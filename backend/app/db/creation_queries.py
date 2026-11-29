from ..config.logger import logger

# language=SQL
create_quiz_table = """
CREATE TABLE IF NOT EXISTS Quiz_table (
    quiz_id SERIAL PRIMARY KEY,
    quiz_title VARCHAR(255),
    published_date TIMESTAMPTZ,
    quiz_type VARCHAR(255),
    start_date TIMESTAMPTZ,
    expiry_date TIMESTAMPTZ,
    quiz_duration INTEGER,
    quiz_password INTEGER,
    publish_code VARCHAR(255) UNIQUE,
    attempted_count INTEGER DEFAULT 0,
    average_score NUMERIC(5,2) DEFAULT 0
);
"""

create_question_table = """
CREATE TABLE IF NOT EXISTS Question_table (
    question_id SERIAL PRIMARY KEY,
    question VARCHAR(500),
    option1 VARCHAR(255),
    option2 VARCHAR(255),
    option3 VARCHAR(255),
    option4 VARCHAR(255),
    question_type VARCHAR(255),
    correct_option VARCHAR(255)[]
);
"""

create_quiz_question_map_table = """
CREATE TABLE IF NOT EXISTS Quiz_Question_map_table (
    qq_id SERIAL PRIMARY KEY,
    quiz_id INTEGER NOT NULL REFERENCES Quiz_table(quiz_id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES Question_table(question_id) ON DELETE CASCADE
);
"""

create_quiz_user_map_table = """
CREATE TABLE IF NOT EXISTS Quiz_User_map_table (
    qu_id SERIAL PRIMARY KEY,
    quiz_id INTEGER NOT NULL REFERENCES Quiz_table(quiz_id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    last_edited TIMESTAMPTZ DEFAULT NOW()
);
"""

create_quiz_attempt_table = """
CREATE TABLE IF NOT EXISTS Quiz_Attempt_table (
    attempt_id SERIAL PRIMARY KEY,
    quiz_id INTEGER NOT NULL REFERENCES Quiz_table(quiz_id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) DEFAULT 'Anonymous',
    score NUMERIC(5,2) NOT NULL,
    total_questions INTEGER NOT NULL,
    correct_count INTEGER NOT NULL,
    attempted_at TIMESTAMPTZ DEFAULT NOW()
);
"""

async def create_query_table(conn):
    try:
        await conn.execute(create_quiz_table)
        await conn.execute(create_question_table)
        await conn.execute(create_quiz_question_map_table)
        await conn.execute(create_quiz_user_map_table)
        await conn.execute(create_quiz_attempt_table)
        logger.info("Database tables initialized successfully.")
    except Exception as e:
        logger.error(f"Unable to create tables: {e}")
