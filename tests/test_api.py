import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import main
from tests.helpers import FakeLLM, make_pdf

SAMPLES = Path(__file__).resolve().parent.parent / "samples"


def fake_route(action, payload):
    return {"status": "success", "endpoint": main.action_router.endpoints[action], "response": {}}


@patch.object(main.action_router, "route_action", side_effect=fake_route)
class TestProcessFile(unittest.TestCase):
    def setUp(self):
        main.classifier._llm = FakeLLM()  # never call Gemini from tests
        self.client = TestClient(main.app)

    def post(self, name, body):
        return self.client.post("/process-file", files={"file": (name, body)})

    def action(self, name, body):
        response = self.post(name, body)
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()["processing_result"]["action"]

    def test_routing(self, _):
        self.assertEqual(self.action("a.pdf", make_pdf("Total: 50000")), "flagged")
        self.assertEqual(self.action("a.pdf", make_pdf("Total: 5")), "accepted")

    def test_samples(self, _):
        expected = {
            "jsons/fraud_risk.json": "alert",
            "jsons/invoice_valid.json": "accepted",
            "jsons/invoice_missing.json": "alert",
            "emails/req_polite.eml": "routine",
            "emails/complaint_escalate.eml": "escalate",
        }
        for sample, action in expected.items():
            with self.subTest(sample):
                path = SAMPLES / sample
                self.assertEqual(self.action(path.name, path.read_bytes()), action)

    def test_unsupported_type(self, _):
        self.assertEqual(self.post("a.docx", b"hello").status_code, 400)

    def test_too_large(self, _):
        big = b"x" * (main.MAX_UPLOAD_BYTES + 1)
        self.assertEqual(self.post("a.txt", big).status_code, 413)

    def test_internal_errors_are_not_exposed(self, _):
        with patch.object(main.json_agent, "process", side_effect=RuntimeError("secret detail")):
            response = self.post("a.json", b"{}")
        self.assertEqual(response.status_code, 500)
        self.assertNotIn("secret", response.text)

    def test_filename_is_only_a_label(self, _):
        response = self.post("../../evil.pdf", make_pdf("hi"))
        trace = response.json()["full_trace"]
        self.assertEqual(trace["metadata"]["filename"], "evil.pdf")


if __name__ == "__main__":
    unittest.main()
