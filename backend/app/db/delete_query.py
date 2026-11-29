from ..config import postgres
from ..config.logger import logger
import traceback

quiz_created_by_user = """
SELECT * FROM 
Quiz_User_map_table
WHERE
user_id = $1 AND quiz_id = $2
"""

question_of_quiz_id = """
SELECT question_id FROM 
Quiz_Question_map_table
WHERE
quiz_id = $1
"""

delete_with_question_id = """
DELETE FROM Question_table
WHERE question_id = ANY($1)
"""

delete_from_Quiz_table = """
DELETE FROM Quiz_table
WHERE quiz_id = $1
"""

delete_from_Quiz_Question_map_table = """
DELETE FROM Quiz_Question_map_table
WHERE quiz_id = $1
"""

delete_from_Quiz_User_map_table = """ 
DELETE FROM Quiz_User_map_table
WHERE quiz_id = $1
"""

async def delete_quiz(user_id: str, quiz_id: int):
    try:
        connection_pool = postgres.connection_pool
        if connection_pool is None:
            connection_pool = await postgres.getConnectionPool()

        async with connection_pool.acquire() as connection:
            async with connection.transaction():
                rows = await connection.fetch(quiz_created_by_user, str(user_id), quiz_id)
                if len(rows) == 0:
                    return {
                        'success': False,
                        'message': f'No quiz found with ID {quiz_id} for this user'
                    }

                records = await connection.fetch(question_of_quiz_id, quiz_id)
                q_ids = [record['question_id'] for record in records]

                await connection.execute(delete_from_Quiz_Question_map_table, quiz_id)
                if q_ids:
                    await connection.execute(delete_with_question_id, q_ids)
                await connection.execute(delete_from_Quiz_User_map_table, quiz_id)
                await connection.execute(delete_from_Quiz_table, quiz_id)

                return {
                    'success': True,
                    'message': f'Quiz {quiz_id} deleted successfully'
                }
    except Exception as e:
        logger.error(f'Unable to delete the quiz: {e}')
        traceback.print_exc()
        return {
            'success': False,
            'message': str(e)
        }
