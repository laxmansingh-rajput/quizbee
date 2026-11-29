import os
import asyncpg
from dotenv import load_dotenv
from .logger import logger

load_dotenv()

connection_pool = None

async def getConnectionPool():
    global connection_pool
    try:
        db_name = os.getenv("POSTGRES_DB", "quizB")
        db_user = os.getenv("POSTGRES_USER", "postgres")
        db_password = os.getenv("POSTGRES_PASSWORD", "1234")
        db_host = os.getenv("POSTGRES_HOST", "127.0.0.1")
        db_port = int(os.getenv("POSTGRES_PORT", "5432"))

        connection_pool = await asyncpg.create_pool(
            min_size=1,
            max_size=10,
            database=db_name,
            user=db_user,
            password=db_password,
            host=db_host,
            port=db_port,
        )
        logger.info(f"PostgreSQL pool initialized for database: {db_name}")
        return connection_pool
    except Exception as e:
        logger.error(f"Unable to create connection pool: {e}")
        return None
