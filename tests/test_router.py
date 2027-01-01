import unittest
from unittest.mock import MagicMock, patch
from core.routers.action_router import ActionRouter


def response(status):
    return MagicMock(status_code=status, content=b"{}", json=lambda: {})


@patch("core.routers.action_router.time.sleep")
@patch("core.routers.action_router.requests.post")
class TestActionRouter(unittest.TestCase):
    def test_not_found_is_a_failure(self, post, sleep):
        post.return_value = response(404)
        result = ActionRouter().route_action("routine", {})
        self.assertEqual(result["status"], "failed")
        self.assertEqual(post.call_count, 1)

    def test_server_error_is_retried(self, post, sleep):
        post.side_effect = [response(503), response(200)]
        self.assertEqual(ActionRouter().route_action("routine", {})["status"], "success")
        self.assertEqual(post.call_count, 2)


if __name__ == "__main__":
    unittest.main()
