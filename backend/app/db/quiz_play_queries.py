import traceback
from datetime import datetime, UTC
from ..config import postgres
from ..config.logger import logger

get_quiz_by_code_query = """
SELECT 
    quiz_id, quiz_title, published_date, quiz_type, 
    start_date, expiry_date, quiz_duration, quiz_password,
    publish_code, attempted_count, average_score
FROM Quiz_table
WHERE publish_code = $1
"""

get_quiz_by_id_query = """
SELECT 
    quiz_id, quiz_title, published_date, quiz_type, 
    start_date, expiry_date, quiz_duration, quiz_password,
    publish_code, attempted_count, average_score
FROM Quiz_table
WHERE quiz_id = $1
"""

get_questions_by_quiz_id_query = """
SELECT 
    qt.question_id, qt.question, 
    qt.option1, qt.option2, qt.option3, qt.option4,
    qt.question_type, qt.correct_option
FROM Quiz_Question_map_table qqm
JOIN Question_table qt ON qqm.question_id = qt.question_id
WHERE qqm.quiz_id = $1
ORDER BY qqm.qq_id ASC
"""

host_saved_quiz_query = """
UPDATE Quiz_table
SET 
    start_date = $1,
    expiry_date = $2,
    quiz_duration = $3,
    quiz_password = $4,
    publish_code = $5,
    quiz_type = 'Normal'
WHERE quiz_id = $6
RETURNING quiz_id, quiz_title, publish_code;
"""

verify_saved_quiz_owner = """
SELECT 1 FROM Quiz_User_map_table
WHERE user_id = $1 AND quiz_id = $2
"""

insert_attempt_query = """
INSERT INTO Quiz_Attempt_table (quiz_id, user_id, user_name, score, total_questions, correct_count)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING attempt_id;
"""

update_quiz_stats_query = """
UPDATE Quiz_table
SET 
    attempted_count = attempted_count + 1,
    average_score = (
        SELECT ROUND(AVG(score)::numeric, 2) 
        FROM Quiz_Attempt_table 
        WHERE quiz_id = $1
    )
WHERE quiz_id = $1;
"""

async def host_saved_quiz_in_db(quiz_id: int, user_id: str, start_date, expiry_date, duration: int, password: int, publish_code: str):
    try:
        connection_pool = postgres.connection_pool
        if connection_pool is None:
            connection_pool = await postgres.getConnectionPool()

        async with connection_pool.acquire() as connection:
            async with connection.transaction():
                owner = await connection.fetch(verify_saved_quiz_owner, str(user_id), quiz_id)
                if not owner:
                    return {'success': False, 'message': 'Quiz not found or not owned by you'}

                updated = await connection.fetchrow(
                    host_saved_quiz_query,
                    start_date, expiry_date, duration, password, publish_code, quiz_id
                )
                if not updated:
                    return {'success': False, 'message': 'Failed to host saved quiz'}

                return {
                    'success': True,
                    'publish_code': updated['publish_code'],
                    'message': 'Quiz hosted successfully'
                }
    except Exception as e:
        logger.error(f"Error hosting saved quiz: {e}")
        traceback.print_exc()
        return {'success': False, 'message': str(e)}

async def get_quiz_info_by_code(code: str, include_answers: bool = False):
    try:
        connection_pool = postgres.connection_pool
        if connection_pool is None:
            connection_pool = await postgres.getConnectionPool()

        async with connection_pool.acquire() as connection:
            quiz = await connection.fetchrow(get_quiz_by_code_query, code.strip().upper())
            if not quiz:
                return {'success': False, 'message': f'Quiz with code "{code}" not found'}

            questions = await connection.fetch(get_questions_by_quiz_id_query, quiz['quiz_id'])
            
            formatted_questions = []
            for q in questions:
                # Filter out blank options
                options = [opt for opt in [q['option1'], q['option2'], q['option3'], q['option4']] if opt]
                q_dict = {
                    'question_id': q['question_id'],
                    'question': q['question'],
                    'options': options,
                    'question_type': q['question_type'],
                }
                if include_answers:
                    q_dict['correct_option'] = list(q['correct_option']) if q['correct_option'] else []
                formatted_questions.append(q_dict)

            now = datetime.now(UTC)
            start = quiz['start_date']
            expiry = quiz['expiry_date']
            
            if start and now < start:
                status = 'Scheduled'
            elif expiry and now > expiry:
                status = 'Expired'
            else:
                status = 'Live'

            return {
                'success': True,
                'quiz': {
                    'quiz_id': quiz['quiz_id'],
                    'quiz_title': quiz['quiz_title'],
                    'quiz_type': quiz['quiz_type'],
                    'status': status,
                    'start_date': quiz['start_date'].isoformat() if quiz['start_date'] else None,
                    'expiry_date': quiz['expiry_date'].isoformat() if quiz['expiry_date'] else None,
                    'quiz_duration': quiz['quiz_duration'],
                    'requires_password': bool(quiz['quiz_password']),
                    'total_questions': len(formatted_questions),
                    'questions': formatted_questions,
                }
            }
    except Exception as e:
        logger.error(f"Error fetching quiz by code: {e}")
        traceback.print_exc()
        return {'success': False, 'message': str(e)}

async def verify_quiz_password_db(code: str, password: int):
    try:
        connection_pool = postgres.connection_pool
        if connection_pool is None:
            connection_pool = await postgres.getConnectionPool()

        async with connection_pool.acquire() as connection:
            quiz = await connection.fetchrow(get_quiz_by_code_query, code.strip().upper())
            if not quiz:
                return {'success': False, 'message': 'Quiz not found'}

            if not quiz['quiz_password'] or quiz['quiz_password'] == password:
                return {'success': True, 'message': 'Password verified'}
            else:
                return {'success': False, 'message': 'Incorrect password'}
    except Exception as e:
        logger.error(f"Error verifying password: {e}")
        return {'success': False, 'message': str(e)}

async def grade_and_submit_quiz(quiz_id: int, user_id: str, user_name: str, user_answers: dict):
    """
    user_answers: dict mapping question_id -> list of selected strings or single string
    """
    try:
        connection_pool = postgres.connection_pool
        if connection_pool is None:
            connection_pool = await postgres.getConnectionPool()

        async with connection_pool.acquire() as connection:
            async with connection.transaction():
                questions = await connection.fetch(get_questions_by_quiz_id_query, quiz_id)
                if not questions:
                    return {'success': False, 'message': 'Quiz questions not found'}

                total_questions = len(questions)
                correct_count = 0
                breakdown = []

                for q in questions:
                    qid = str(q['question_id'])
                    correct_raw = q['correct_option'] or []
                    correct_set = set(map(str.strip, correct_raw))

                    user_ans = user_answers.get(qid, [])
                    if isinstance(user_ans, str):
                        user_ans_set = {user_ans.strip()} if user_ans.strip() else set()
                    elif isinstance(user_ans, list):
                        user_ans_set = set(map(str.strip, user_ans))
                    else:
                        user_ans_set = set()

                    is_correct = (user_ans_set == correct_set) and len(correct_set) > 0
                    if is_correct:
                        correct_count += 1

                    options = [opt for opt in [q['option1'], q['option2'], q['option3'], q['option4']] if opt]

                    breakdown.append({
                        'question_id': q['question_id'],
                        'question': q['question'],
                        'options': options,
                        'question_type': q['question_type'],
                        'user_answers': list(user_ans_set),
                        'correct_answers': list(correct_set),
                        'is_correct': is_correct
                    })

                score_percentage = round((correct_count / total_questions) * 100, 2) if total_questions > 0 else 0.0

                # Insert attempt
                await connection.execute(
                    insert_attempt_query,
                    quiz_id, str(user_id), user_name or 'Anonymous',
                    score_percentage, total_questions, correct_count
                )

                # Update quiz attempted_count and average_score
                await connection.execute(update_quiz_stats_query, quiz_id)

                return {
                    'success': True,
                    'score': score_percentage,
                    'total_questions': total_questions,
                    'correct_count': correct_count,
                    'breakdown': breakdown,
                    'message': 'Quiz submitted and graded successfully'
                }
    except Exception as e:
        logger.error(f"Error grading quiz: {e}")
        traceback.print_exc()
        return {'success': False, 'message': str(e)}
