import os
import redis
from .logger import logger

class MemoryCache:
    """In-memory fallback cache when Redis is unavailable."""
    def __init__(self):
        self._store = {}

    def get(self, key):
        return self._store.get(key)

    def set(self, key, value, ex=None):
        self._store[key] = value
        return True

    def delete(self, *keys):
        count = 0
        for k in keys:
            if k in self._store:
                del self._store[k]
                count += 1
        return count

    def exists(self, key):
        return 1 if key in self._store else 0

    def keys(self, pattern="*"):
        return list(self._store.keys())

redis_host = os.getenv("REDIS_HOST", "localhost")
redis_port = int(os.getenv("REDIS_PORT", "6379"))

try:
    r = redis.Redis(host=redis_host, port=redis_port, decode_responses=True, socket_connect_timeout=1)
    r.ping()
    redis_store = r
    logger.info("Connected to Redis successfully.")
except Exception as e:
    logger.warning(f"Redis not available ({e}). Using in-memory cache fallback.")
    redis_store = MemoryCache()
