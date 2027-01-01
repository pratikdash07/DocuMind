import unittest
from agents.pdf_agent.pdf_agent import PDFAgent
from tests.helpers import make_pdf


class TestPDFAgent(unittest.TestCase):
    def setUp(self):
        self.agent = PDFAgent()

    def run_agent(self, text):
        pdf = make_pdf(text)
        return self.agent.process("a.pdf", {}, text=self.agent.extract_text(pdf))

    def test_large_invoice_is_flagged(self):
        result = self.run_agent("Total: $12,050.00")
        self.assertEqual(result["invoice_total"], 12050)
        self.assertEqual(result["action"], "flagged")

    def test_subtotal_is_ignored(self):
        self.assertEqual(self.agent.extract_invoice_total("Subtotal: 10\nTotal: 12"), 12)

    def test_policy_and_total_flags_are_both_kept(self):
        result = self.run_agent("GDPR and FDA apply. Total 20000")
        self.assertEqual(result["policy_mentions"], ["GDPR", "FDA"])
        self.assertEqual(len(result["flags"]), 2)

    def test_small_invoice_is_accepted(self):
        self.assertEqual(self.run_agent("Total: 50")["action"], "accepted")

    def test_unreadable_file_is_flagged(self):
        text = self.agent.extract_text(b"not a pdf")
        self.assertEqual(self.agent.process("a.pdf", {}, text=text)["action"], "flagged")


if __name__ == "__main__":
    unittest.main()
