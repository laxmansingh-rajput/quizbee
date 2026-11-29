from ..config import postgres
from ..config.logger import logger
import traceback

read_user_created_quiz = """
SELECT 
    qum.quiz_id,
    qum.user_id,
    qum.last_edited,
    qt.quiz_title,
    qt.quiz_type,
    qt.published_date,
    qt.start_date,
    qt.expiry_date,
    qt.quiz_duration,
    qt.quiz_password,
    qt.publish_code,
    qt.attempted_count,
    qt.average_score
FROM quiz_user_map_table qum
LEFT JOIN Quiz_table qt
ON qum.quiz_id = qt.quiz_id
WHERE qum.user_id = $1
ORDER BY qt.published_date DESC
"""

def format_data(records: list) -> dict:
    data = {}
    for record in records:
        if record["quiz_id"] is None:
            continue
        data[record["quiz_id"]] = {
            "quiz_title": record["quiz_title"],
            "quiz_type": record["quiz_type"],
            "published_date": record["published_date"].isoformat() if record["published_date"] else None,
            "last_edited": record["last_edited"].isoformat() if record["last_edited"] else None,
            "start_date": record["start_date"].isoformat() if record["start_date"] else None,
            "expiry_date": record["expiry_date"].isoformat() if record["expiry_date"] else None,
            "quiz_duration": record["quiz_duration"],
            "quiz_password": record["quiz_password"],
            "publish_code": record["publish_code"],
            "attempted_count": record["attempted_count"] or 0,
            "average_score": float(record["average_score"]) if record["average_score"] is not None else 0.0,
        }

    return data

async def get_creation_from_db(user_id: str) -> dict:
    try:
        connection_pool = postgres.connection_pool
        if connection_pool is None:
            connection_pool = await postgres.getConnectionPool()

        async with connection_pool.acquire() as connection:
            rows = await connection.fetch(
                read_user_created_quiz, str(user_id)
            )
            data = format_data(rows)
            return {
                'success': True,
                'data': data
            }
            
    except Exception as e:
        logger.error(f"failed to fetch the user data due to {e}")
        traceback.print_exc()
        return {
            'success': False,
            'message': str(e)
        }
