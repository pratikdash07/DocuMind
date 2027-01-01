import json
import logging
import os
import re
import dotenv

# LLM imports
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI

dotenv.load_dotenv()

logger = logging.getLogger(__name__)

DEFAULT_MODEL = "gemini-3.5-flash-lite"

# The document is passed in as a template variable, so braces in it are safe.
PROMPT = ChatPromptTemplate.from_template("""
You are a business document classifier. Classify this document into one of:
[RFQ, Complaint, Invoice, Regulation, Fraud Risk]

Here are some examples:

Example 1:
Content: "Please send me a quote for 100 units of product X."
Label: RFQ

Example 2:
Content: "I am unhappy with the service and want to file a complaint."
Label: Complaint

Example 3:
Content: "This invoice shows a total amount due of $12,000."
Label: Invoice

Example 4:
Content: "Our policy is compliant with GDPR and FDA."
Label: Regulation

Example 5:
Content: "We have detected unauthorized activity. This may be fraud."
Label: Fraud Risk

Now classify the following document. Respond with only the label.
Content:
{content}
""")

# Words that mark a structured document as suspect, even if it fits a schema
FRAUD_WORDS = re.compile(r"\b(fraud|fraudulent|suspicious|unauthorized|scam)\b", re.IGNORECASE)


class ClassifierAgent:
    def __init__(self, llm=None):
        self._llm = llm
        self.intent_labels = ["RFQ", "Complaint", "Invoice", "Regulation", "Fraud Risk"]
        # For fallback rule-based detection
        self.intent_examples = {
            "RFQ": ["request for quote", "request for quotation", "quotation", "quote needed", "rfq"],
            "Complaint": ["not satisfied", "complaint", "issue", "problem", "bad experience", "unsatisfied"],
            "Invoice": ["invoice", "bill", "amount due", "payment due", "billed"],
            "Regulation": ["regulation", "compliance", "policy", "gdpr", "fda"],
            "Fraud Risk": ["fraud", "fraudulent", "suspicious", "unauthorized", "risk", "scam"]
        }

    @property
    def llm(self):
        # Created on first use, so a missing API key leaves the rules working.
        if self._llm is None:
            self._llm = ChatGoogleGenerativeAI(
                model=os.getenv("GEMINI_MODEL", DEFAULT_MODEL),
                timeout=30,
                max_retries=2,
            )
        return self._llm

    def detect_format(self, file_path, content):
        ext = os.path.splitext(file_path)[1].lower()
        if ext == ".json":
            return "JSON"
        elif ext in [".eml", ".txt"]:
            return "Email"
        elif ext == ".pdf":
            return "PDF"
        try:
            json.loads(content)
            return "JSON"
        except ValueError:
            pass
        if "From:" in content and "Subject:" in content:
            return "Email"
        return "Unknown"

    def detect_intent(self, content):
        if not content.strip():
            return "Unknown"

        # --- 1. Schema Matching for JSON ---
        try:
            data = json.loads(content)
        except ValueError:
            data = None
        if isinstance(data, dict):
            schema_intent = None
            if all(key in data for key in ["order_id", "customer", "amount"]):
                schema_intent = "Invoice"
            elif all(key in data for key in ["rfq_id", "customer", "items"]):
                schema_intent = "RFQ"
            if schema_intent:
                return "Fraud Risk" if FRAUD_WORDS.search(content) else schema_intent

        # --- 2. LLM with Few-Shot Prompt ---
        try:
            reply = self.llm.invoke(PROMPT.invoke({"content": content})).content
            # Gemini 3 models can return a list of content blocks instead of a string
            if isinstance(reply, list):
                reply = " ".join(
                    block if isinstance(block, str) else block.get("text", "")
                    for block in reply
                )
            for label in self.intent_labels:
                if label.lower() in reply.lower():
                    return label
            logger.warning("LLM returned no known label; using keyword rules")
        except Exception as e:
            logger.warning("LLM classification failed (%s); using keyword rules", type(e).__name__)

        # --- 3. Fallback: Rule-based intent detection ---
        content_lower = content.lower()
        for intent, keywords in self.intent_examples.items():
            for kw in keywords:
                if re.search(rf"\b{re.escape(kw)}s?\b", content_lower):
                    return intent
        return "Unknown"

    def classify(self, file_path, content):
        fmt = self.detect_format(file_path, content)
        intent = self.detect_intent(content)
        return {"format": fmt, "intent": intent}
