import logging
import re
import os
from io import BytesIO
from pypdf import PdfReader
from core.memory.redis_client import MemoryStore

logger = logging.getLogger(__name__)

# "Total", "Total amount", "Total due (USD)" and so on, followed by a number
# with an optional currency. "Subtotal" and "Sub total" are not matched.
TOTAL_PATTERN = re.compile(
    r"(?<!sub )(?<!sub-)\btotal\b(?:\s+(?:amount|due))*"
    r"\s*(?:\([A-Za-z]{3}\))?\s*[:=\-]?"
    r"\s*(?:[$€£₹]|USD|EUR|GBP|INR|Rs\.?)?"
    r"\s*(\d[\d,]*(?:\.\d+)?)",
    re.IGNORECASE,
)


class PDFAgent:
    def __init__(self):
        self.compliance_keywords = ["GDPR", "FDA", "HIPAA", "PCI"]
        self.invoice_threshold = 10000
        self.memory_store = MemoryStore()

    def extract_text(self, source):
        """
        Extracts text from a PDF given as a file path or bytes, handling missing
        EOF markers and corrupted files. Returns an empty string if extraction fails.
        """
        try:
            if isinstance(source, bytes):
                pdf_data = source
            else:
                with open(source, "rb") as f:
                    pdf_data = f.read()

            # Check for PDF header
            if not pdf_data.startswith(b'%PDF-'):
                return ""

            # Fix missing EOF marker
            if pdf_data.rfind(b'%%EOF') == -1:
                pdf_data += b'\n%%EOF\n'

            reader = PdfReader(BytesIO(pdf_data), strict=False)
            return "".join(page.extract_text() or "" for page in reader.pages)

        except Exception as e:
            logger.warning("PDF text extraction failed (%s)", type(e).__name__)
            return ""

    def extract_invoice_total(self, text):
        """Return the largest total found in the text, or None."""
        totals = [float(m.replace(",", "")) for m in TOTAL_PATTERN.findall(text)]
        return max(totals) if totals else None

    def extract_policy_mentions(self, text):
        return [
            keyword for keyword in self.compliance_keywords
            if re.search(rf"\b{keyword}\b", text, re.IGNORECASE)
        ]

    def process(self, file_path, classification, source_id=None, text=None):
        source_id = source_id or os.path.splitext(os.path.basename(file_path))[0]

        # Log metadata
        self.memory_store.log_metadata(
            source_id,
            {
                "source": "pdf",
                "filename": file_path,
                "classification": classification
            }
        )

        if text is None:
            text = self.extract_text(file_path)
        result = {"text": text}
        flags = []

        # An unreadable or scanned PDF needs a person to look at it
        if not text.strip():
            flags.append("No extractable text")

        # Check for invoice total
        total = self.extract_invoice_total(text)
        if total is not None:
            result["invoice_total"] = total
            if total > self.invoice_threshold:
                flags.append("Invoice total exceeds 10,000")

        # Check for compliance keywords
        mentions = self.extract_policy_mentions(text)
        if mentions:
            result["policy_mentions"] = mentions
            flags.append(f"Policy mentions: {', '.join(mentions)}")

        if flags:
            result["flags"] = flags
            result["flag"] = "; ".join(flags)
        action = "flagged" if flags else "accepted"
        result["action"] = action

        # Log fields and action
        self.memory_store.log_agent_fields(source_id, "pdf_agent", result)
        self.memory_store.log_action(source_id, action)

        # Log decision trace
        trace = {
            "step": "pdf_processed",
            "result": result,
            "action": action
        }
        self.memory_store.log_decision_trace(source_id, trace)

        return result
