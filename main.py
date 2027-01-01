from fastapi import FastAPI, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from agents.classifier_agent.classifier import ClassifierAgent
from agents.email_agent.email_agent import EmailAgent
from agents.json_agent.json_agent import JSONAgent
from agents.pdf_agent.pdf_agent import PDFAgent
from core.routers.action_router import ActionRouter
from core.memory.redis_client import MemoryStore
import os
import logging
import uuid

# Set up logging
os.makedirs("logs", exist_ok=True)
logging.basicConfig(
    filename="logs/processing.log",
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # the frontend enforces the same limit

ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:8080,http://127.0.0.1:8080"
).split(",")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["POST"],
    allow_headers=["*"],
)

# Initialize components
classifier = ClassifierAgent()
email_agent = EmailAgent()
json_agent = JSONAgent()
pdf_agent = PDFAgent()
action_router = ActionRouter()
memory_store = MemoryStore()


# A plain `def` so that FastAPI runs the blocking LLM, Redis and HTTP calls
# in a worker thread instead of on the event loop.
@app.post("/process-file")
def process_file(file: UploadFile):
    # The client's filename is used only as a label, never as a path on disk.
    filename = os.path.basename((file.filename or "").replace("\\", "/"))
    try:
        stem, ext = os.path.splitext(filename)
        ext = ext.lower()
        source_id = f"{stem}-{uuid.uuid4().hex[:8]}"

        raw = file.file.read(MAX_UPLOAD_BYTES + 1)
        if len(raw) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="File is larger than 10 MB")

        logger.info("Started processing: %r (%s)", filename, source_id)

        # Read content
        if ext == ".pdf":
            content = pdf_agent.extract_text(raw)
        else:
            try:
                content = raw.decode("utf-8-sig")
            except UnicodeDecodeError:
                # Emails can use other charsets, which the email parser handles.
                if ext not in (".eml", ".txt"):
                    raise HTTPException(status_code=400, detail="Unsupported format")
                content = raw.decode("utf-8", errors="replace")

        # Classify
        fmt = classifier.detect_format(filename, content)
        if fmt == "Unknown":
            raise HTTPException(status_code=400, detail="Unsupported format")
        intent_text = content
        if fmt == "Email":
            fields = email_agent.extract_fields(raw)
            intent_text = f"Subject: {fields['subject']}\n\n{fields['body']}"
        classification = {"format": fmt, "intent": classifier.detect_intent(intent_text)}
        logger.info("Classification result: %s", classification)

        # Agent processing
        if fmt == "Email":
            result = email_agent.process(filename, raw, classification, source_id)
        elif fmt == "JSON":
            result = json_agent.process(filename, content, classification, source_id)
        else:
            result = pdf_agent.process(filename, classification, source_id, text=content)

        # Suspected fraud is a risk alert, whatever the agent decided
        if classification["intent"] == "Fraud Risk":
            result["action"] = "alert"
            memory_store.log_action(source_id, result["action"])

        # Action routing
        payload = {"source_id": source_id, "result": result}
        action_result = action_router.route_action(result["action"], payload)
        # Document contents are deliberately kept out of the log file.
        logger.info(
            "Action %s for %s: %s",
            result["action"], source_id, action_result["status"]
        )

        return {
            "classification": classification,
            "processing_result": result,
            "action_router_result": action_result,
            "full_trace": memory_store.get_full_trace(source_id)
        }

    except HTTPException:
        raise
    except Exception:
        logger.exception("Error processing %r", filename)
        raise HTTPException(status_code=500, detail="Processing failed")
