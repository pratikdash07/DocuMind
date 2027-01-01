"""Replaces Redis with an in-memory fake, so the tests run offline."""
import fakeredis
import redis

_server = fakeredis.FakeServer()


def _fake_redis(*args, **kwargs):
    return fakeredis.FakeRedis(server=_server, decode_responses=True)


redis.Redis = _fake_redis
