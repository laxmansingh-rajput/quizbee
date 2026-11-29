from ..config import postgres
from ..config.logger import logger 
import traceback

insert_into_query = """
INSERT INTO Quiz_table
(
    quiz_title,
    published_date,
    quiz_type,
    start_date,
    expiry_date,
    quiz_duration,
    quiz_password,
    publish_code
)
VALUES
($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING quiz_id;
"""

inserting_into_question_query = """
INSERT INTO Question_table
(
    question,
    option1,
    option2,
    option3,
    option4,
    question_type,
    correct_option
)
VALUES
($1, $2, $3, $4, $5, $6, $7)
RETURNING question_id;
"""

insert_into_quiz_question_map_query = """
INSERT INTO Quiz_Question_map_table
(
    quiz_id,
    question_id
)
VALUES
($1, $2);
"""

insert_into_quiz_user_map_query = """
INSERT INTO Quiz_User_map_table
(
    quiz_id,
    user_id
)
VALUES
($1, $2);
"""

data_with_userid_and_user_title = """
    SELECT 1 FROM 
    Quiz_User_map_table qum
    JOIN Quiz_table qt ON qum.quiz_id = qt.quiz_id
    WHERE 
    qum.user_id = $1 AND qt.quiz_title = $2
"""

async def insert_into_question(questions, connection, quiz_id):
    try:
        for question in questions:
            # Handle both dict access and model attributes safely
            q_text = question.get('question') if isinstance(question, dict) else question.question
            options = question.get('option', []) if isinstance(question, dict) else question.option
            correct_opts = question.get('correct_option', []) if isinstance(question, dict) else question.correct_option
            q_type = question.get('question_type', 'Single') if isinstance(question, dict) else question.question_type

            # Ensure exactly 4 option slots safely
            opt_list = list(options)
            while len(opt_list) < 4:
                opt_list.append("")
            option1, option2, option3, option4 = opt_list[:4]

            question_id = await connection.fetchval(
                inserting_into_question_query,
                q_text, option1, option2, option3, option4, q_type, list(correct_opts)
            )
            await connection.execute(insert_into_quiz_question_map_query, quiz_id, question_id)

        return True
    except Exception as e:
        logger.error(f"Unable to insert question: {e}")
        traceback.print_exc()
        return False

async def insert_quiz(payload, questions, user_id):
    connection_pool = postgres.connection_pool
    if connection_pool is None:
        connection_pool = await postgres.getConnectionPool()

    try:
        async with connection_pool.acquire() as connection:      
            async with connection.transaction():
                # Check for existing quiz with same title for this user
                rows = await connection.fetch(
                    data_with_userid_and_user_title,
                    str(user_id),
                    payload["quiz_title"]
                )
                if len(rows) != 0:
                    return {
                        'success': False,
                        'message': 'Quiz with the same title already exists in your workspace'
                    }

                quiz_id = await connection.fetchval(
                    insert_into_query,
                    payload['quiz_title'],
                    payload['published_date'],
                    payload['quiz_type'],
                    payload['start_date'],
                    payload['expiry_date'],
                    payload['quiz_duration'],
                    payload['quiz_password'],
                    payload['publish_code']
                )

                if questions and len(questions) > 0:
                    status = await insert_into_question(questions, connection, quiz_id)
                    if not status:
                        return {'success': False, 'message': 'Failed to insert questions'}

                await connection.execute(insert_into_quiz_user_map_query, quiz_id, str(user_id))

        return {
            'success': True,
            'quiz_id': quiz_id,
            'message': 'Quiz added successfully'
        }
    except Exception as e:
        logger.error(f"Error in insert_quiz: {e}")
        traceback.print_exc()
        return {
            'success': False,
            'message': f'Failed to create quiz: {str(e)}'
        }
