import re
import os
from email import message_from_bytes, policy
from core.memory.redis_client import MemoryStore


def _contains(text, keywords):
    """True if any keyword appears in text as a whole word or phrase."""
    return any(re.search(rf"\b{re.escape(kw)}s?\b", text) for kw in keywords)


def _decode_body(message):
    part = message.get_body(preferencelist=("plain", "html")) or message
    payload = part.get_payload(decode=True) or b""
    try:
        text = payload.decode(part.get_content_charset() or "utf-8", errors="replace")
    except LookupError:  # unknown charset name
        text = payload.decode("utf-8", errors="replace")
    if part.get_content_type() == "text/html":
        text = re.sub(r"<[^>]+>", " ", text)
    return text


class EmailAgent:
    def __init__(self):
        self.urgent_keywords = ["urgent", "immediately", "asap", "important", "high priority"]
        # Checked in this order, so a politely worded threat is still a threat.
        self.tone_keywords = {
            "escalation": ["not acceptable", "unhappy", "angry", "frustrated", "escalate", "escalation"],
            "threatening": [
                "legal action", "lawsuit", "report you", "report this",
                "report to authorities", "compensation"
            ],
            "polite": ["please", "kindly", "would you", "thank you"],
        }
        self.memory_store = MemoryStore()

    def extract_fields(self, content):
        raw = content.encode("utf-8") if isinstance(content, str) else content
        raw = raw.removeprefix(b"\xef\xbb\xbf").lstrip()
        message = message_from_bytes(raw, policy=policy.default)

        if message["From"] or message["Subject"]:
            sender = str(message["From"] or "Unknown").strip()
            subject = str(message["Subject"] or "No Subject").strip()
            body = _decode_body(message)
        else:  # plain text with no email headers
            sender, subject = "Unknown", "No Subject"
            body = raw.decode("utf-8", errors="replace")
        body = body.replace("\r\n", "\n")

        urgency = _contains(f"{subject}\n{body}".lower(), self.urgent_keywords)
        issue = subject if subject != "No Subject" else body[:50]

        return {
            "sender": sender,
            "subject": subject,
            "urgency": "high" if urgency else "normal",
            "issue": issue,
            "body": body
        }

    def detect_tone(self, content):
        content_lower = content.lower()
        for tone, keywords in self.tone_keywords.items():
            if _contains(content_lower, keywords):
                return tone
        return "neutral"

    def process(self, file_path, content, classification, source_id=None):
        source_id = source_id or os.path.splitext(os.path.basename(file_path))[0]

        # Log metadata
        self.memory_store.log_metadata(
            source_id,
            {
                "source": "email",
                "filename": file_path,
                "classification": classification
            }
        )

        # Extract fields and log
        fields = self.extract_fields(content)
        self.memory_store.log_agent_fields(source_id, "email_agent", fields)

        # Detect tone and determine action
        tone = self.detect_tone(f"{fields['subject']}\n{fields['body']}")
        fields["tone"] = tone
        if tone in ["escalation", "threatening"] or fields["urgency"] == "high":
            action = "escalate"
        else:
            action = "routine"

        # Log action
        self.memory_store.log_action(source_id, action)
        fields["action"] = action

        # Log decision trace (for demonstration, a simple dict)
        trace = {
            "step": "email_processed",
            "fields": fields,
            "action": action
        }
        self.memory_store.log_decision_trace(source_id, trace)

        return fields
