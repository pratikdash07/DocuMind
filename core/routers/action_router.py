import os
import requests
import time

class ActionRouter:
    def __init__(self, base_url=None):
        base_url = (base_url or os.getenv("ROUTER_BASE_URL", "http://localhost:8001")).rstrip("/")
        self.endpoints = {
            "escalate": f"{base_url}/crm/escalate",
            "routine": f"{base_url}/crm/log",
            "alert": f"{base_url}/risk_alert",
            "flagged": f"{base_url}/compliance/flag",
            "accepted": f"{base_url}/compliance/accept"
        }
        self.max_retries = 3
        self.base_delay = 1  # seconds

    def route_action(self, action: str, payload: dict) -> dict:
        url = self.endpoints.get(action)
        if not url:
            return {"status": "error", "message": f"No endpoint for action: {action}"}
        error = None
        for attempt in range(1, self.max_retries + 1):
            try:
                response = requests.post(url, json=payload, timeout=5)
            except requests.RequestException as e:
                error = type(e).__name__
            else:
                if 200 <= response.status_code < 300:
                    try:
                        body = response.json() if response.content else {}
                    except ValueError:
                        body = response.text
                    return {"status": "success", "endpoint": url, "response": body}
                error = f"HTTP {response.status_code}"
                if response.status_code < 500:  # retrying will not help
                    break
            if attempt < self.max_retries:
                time.sleep(self.base_delay * (2 ** (attempt - 1)))  # exponential backoff
        return {
            "status": "failed",
            "endpoint": url,
            "error": error,
            "attempts": attempt
        }
