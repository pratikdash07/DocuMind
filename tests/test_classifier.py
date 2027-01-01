import unittest
from agents.classifier_agent.classifier import ClassifierAgent
from tests.helpers import FakeLLM


class TestClassifierAgent(unittest.TestCase):
    def setUp(self):
        self.agent = ClassifierAgent(llm=FakeLLM())

    def test_detect_format(self):
        self.assertEqual(self.agent.detect_format("a.json", "{}"), "JSON")
        self.assertEqual(self.agent.detect_format("a.eml", ""), "Email")
        self.assertEqual(self.agent.detect_format("a.pdf", ""), "PDF")
        self.assertEqual(self.agent.detect_format("a.docx", "hello"), "Unknown")

    def test_keyword_rules_when_llm_fails(self):
        self.assertEqual(self.agent.detect_intent("We need a quotation."), "RFQ")
        self.assertEqual(self.agent.detect_intent("I have a complaint."), "Complaint")

    def test_reply_as_content_blocks(self):
        agent = ClassifierAgent(llm=FakeLLM([{"type": "text", "text": "Regulation"}]))
        self.assertEqual(agent.detect_intent("Some text"), "Regulation")

    def test_braces_reach_the_llm(self):
        llm = FakeLLM("Invoice")
        self.assertEqual(ClassifierAgent(llm=llm).detect_intent("Pay {this} {"), "Invoice")
        self.assertEqual(llm.calls, 1)

    def test_empty_content_skips_llm(self):
        llm = FakeLLM("Invoice")
        self.assertEqual(ClassifierAgent(llm=llm).detect_intent("  "), "Unknown")
        self.assertEqual(llm.calls, 0)

    def test_suspicious_invoice_is_fraud_risk(self):
        content = '{"order_id": 1, "customer": "x", "amount": 5, "note": "Looks suspicious"}'
        self.assertEqual(self.agent.detect_intent(content), "Fraud Risk")


if __name__ == "__main__":
    unittest.main()
