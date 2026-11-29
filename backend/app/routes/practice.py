from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from ..services.ai_service import generate_quiz_questions
from ..config.logger import logger

practice_router = APIRouter(prefix="/practice", tags=["practice"])

PRESET_TOPICS = [
    {
        "id": "dsa",
        "title": "Data Structures & Algorithms",
        "description": "Arrays, Trees, Graphs, Sorting, Dynamic Programming",
        "icon": "code"
    },
    {
        "id": "webdev",
        "title": "Web Development & Architecture",
        "description": "React, REST APIs, HTTP protocols, Browser internals",
        "icon": "globe"
    },
    {
        "id": "python",
        "title": "Python & FastAPI Backend",
        "description": "Asyncio, Pydantic, Type Hints, Concurrency, ORMs",
        "icon": "server"
    },
    {
        "id": "database",
        "title": "Databases & Vector Search",
        "description": "PostgreSQL, Indexing, ACID, Vector Embeddings, Qdrant",
        "icon": "database"
    },
    {
        "id": "ai-ml",
        "title": "Artificial Intelligence & LLMs",
        "description": "Prompt Engineering, RAG Architectures, Fine-tuning",
        "icon": "cpu"
    },
    {
        "id": "science",
        "title": "General Science & Tech Trivia",
        "description": "Physics, Astronomy, Famous Computer Scientists",
        "icon": "atom"
    }
]

class GeneratePracticeRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=200)
    difficulty: str = Field(default="Medium")
    num_questions: int = Field(default=5, ge=1, le=15)

@practice_router.get("/topics")
async def get_practice_topics():
    return {
        "success": True,
        "topics": PRESET_TOPICS
    }

@practice_router.post("/generate")
async def generate_practice_session(payload: GeneratePracticeRequest):
    try:
        questions = await generate_quiz_questions(
            topic=payload.topic,
            num_questions=payload.num_questions,
            difficulty=payload.difficulty,
            question_type="Mixed"
        )
        return {
            "success": True,
            "topic": payload.topic,
            "difficulty": payload.difficulty,
            "questions": questions,
            "message": "Practice session ready"
        }
    except Exception as e:
        logger.error(f"Error generating practice session: {e}")
        raise HTTPException(status_code=500, detail=str(e))
