import unittest
from agents.email_agent.email_agent import EmailAgent


class TestEmailAgent(unittest.TestCase):
    def setUp(self):
        self.agent = EmailAgent()

    def test_extract_fields_with_windows_line_endings(self):
        fields = self.agent.extract_fields(
            "From: user@example.com\r\nSubject: Urgent Issue\r\n\r\nFix this ASAP."
        )
        self.assertEqual(fields["sender"], "user@example.com")
        self.assertEqual(fields["urgency"], "high")
        self.assertEqual(fields["body"], "Fix this ASAP.")

    def test_polite_threat_is_threatening(self):
        self.assertEqual(
            self.agent.detect_tone("Please refund me or we will take legal action."),
            "threatening",
        )

    def test_keywords_match_whole_words(self):
        self.assertEqual(self.agent.detect_tone("The reporting tool is unimportant."), "neutral")

    def test_process(self):
        content = "From: boss@company.com\nSubject: Complaint\n\nThis is not acceptable."
        result = self.agent.process("mail.eml", content, {})
        self.assertEqual(result["action"], "escalate")


if __name__ == "__main__":
    unittest.main()
