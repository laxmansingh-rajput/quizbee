from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any
from ..db.quiz_play_queries import (
    get_quiz_info_by_code,
    verify_quiz_password_db,
    grade_and_submit_quiz
)
from ..config.logger import logger
import traceback

class VerifyPasswordRequest(BaseModel):
    publish_code: str
    password: int

class SubmitQuizRequest(BaseModel):
    quiz_id: int
    user_id: Optional[str] = "guest"
    user_name: Optional[str] = "Anonymous"
    answers: Dict[str, Any]  # question_id -> list of selected strings or single string

async def get_quiz_by_code_endpoint(publish_code: str):
    res = await get_quiz_info_by_code(publish_code, include_answers=False)
    if not res.get('success'):
        raise HTTPException(status_code=404, detail=res.get('message', 'Quiz not found'))
    return res

async def verify_password_endpoint(payload: VerifyPasswordRequest):
    res = await verify_quiz_password_db(payload.publish_code, payload.password)
    if not res.get('success'):
        raise HTTPException(status_code=401, detail=res.get('message', 'Incorrect password'))
    return res

async def submit_quiz_endpoint(payload: SubmitQuizRequest):
    res = await grade_and_submit_quiz(
        quiz_id=payload.quiz_id,
        user_id=payload.user_id,
        user_name=payload.user_name,
        user_answers=payload.answers
    )
    if not res.get('success'):
        raise HTTPException(status_code=400, detail=res.get('message', 'Failed to grade quiz'))
    return res
