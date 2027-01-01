import unittest
from agents.json_agent.json_agent import JSONAgent


class TestJSONAgent(unittest.TestCase):
    def setUp(self):
        self.agent = JSONAgent()

    def run_agent(self, content):
        return self.agent.process("order.json", content, {})

    def test_valid(self):
        result = self.run_agent('{"order_id": 1, "customer": "A", "amount": 9.5}')
        self.assertTrue(result["valid"])
        self.assertEqual(result["action"], "accepted")

    def test_missing_field(self):
        result = self.run_agent('{"order_id": 1, "customer": "A"}')
        self.assertEqual(result["anomalies"], ["Missing field: amount"])
        self.assertEqual(result["action"], "alert")

    def test_type_error(self):
        result = self.run_agent('{"order_id": "1", "customer": "A", "amount": 2}')
        self.assertEqual(result["anomalies"], ["order_id should be int"])

    def test_invalid_json(self):
        self.assertEqual(self.run_agent("{oops")["anomalies"], ["Invalid JSON"])

    def test_array(self):
        self.assertEqual(self.run_agent("[1, 2]")["anomalies"], ["JSON root should be an object"])


if __name__ == "__main__":
    unittest.main()
