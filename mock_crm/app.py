"""Stand-in for the CRM and compliance services, for local runs only."""
from fastapi import FastAPI

app = FastAPI()


def _receive(payload: dict):
    return {"received": payload.get("source_id")}


for path in ("/crm/escalate", "/crm/log", "/risk_alert", "/compliance/flag", "/compliance/accept"):
    app.post(path)(_receive)
