import json
import os
from core.memory.redis_client import MemoryStore

# type -> (id field, all required fields, field -> (accepted types, description))
SCHEMAS = {
    "RFQ": (
        "rfq_id",
        ["rfq_id", "customer", "items"],
        {"rfq_id": (int, "int"), "items": (list, "a list")},
    ),
    "Invoice": (
        "order_id",
        ["order_id", "customer", "amount"],
        {"order_id": (int, "int"), "amount": ((int, float), "a number")},
    ),
}


class JSONAgent:
    def __init__(self):
        self.memory_store = MemoryStore()

    def validate(self, content):
        """Return (detected_type, data, anomalies) for a JSON string."""
        try:
            data = json.loads(content)
        except ValueError:
            return None, None, ["Invalid JSON"]
        if not isinstance(data, dict):
            return None, data, ["JSON root should be an object"]

        # The id field identifies the schema, so that a document with other
        # fields missing is still recognised.
        for name, (id_field, required, types) in SCHEMAS.items():
            if id_field not in data:
                continue
            anomalies = [f"Missing field: {field}" for field in required if field not in data]
            for field, (expected, description) in types.items():
                value = data.get(field)
                # bool is a subclass of int, but true is not a valid id or amount
                if field in data and (isinstance(value, bool) or not isinstance(value, expected)):
                    anomalies.append(f"{field} should be {description}")
            return name, data, anomalies

        return None, data, ["Unknown JSON schema"]

    def process(self, file_path, content, classification, source_id=None):
        source_id = source_id or os.path.splitext(os.path.basename(file_path))[0]

        self.memory_store.log_metadata(
            source_id,
            {
                "source": "json",
                "filename": file_path,
                "classification": classification
            }
        )

        detected_type, data, anomalies = self.validate(content)
        action = "alert" if anomalies else "accepted"
        result = {
            "valid": not anomalies,
            "type": detected_type,
            "data": data,
            "anomalies": anomalies,
            "action": action
        }

        self.memory_store.log_agent_fields(source_id, "json_agent", result)
        self.memory_store.log_action(source_id, action)
        self.memory_store.log_decision_trace(
            source_id,
            {"step": "json_processed", "result": result, "action": action}
        )

        return result
