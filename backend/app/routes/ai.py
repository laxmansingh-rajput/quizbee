from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from ..services.ai_service import generate_quiz_questions
from ..services.rag_service import process_pdf_and_generate_quiz
from ..config.logger import logger
import traceback

ai_router = APIRouter(prefix="/ai", tags=["ai"])

class GenerateQuizRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=200)
    num_questions: int = Field(default=5, ge=1, le=20)
    difficulty: str = Field(default="Medium")
    question_type: str = Field(default="Single") # "Single", "Multiple", "Mixed"

@ai_router.post("/generate")
async def generate_from_topic(payload: GenerateQuizRequest):
    try:
        questions = await generate_quiz_questions(
            topic=payload.topic,
            num_questions=payload.num_questions,
            difficulty=payload.difficulty,
            question_type=payload.question_type
        )
        return {
            "success": True,
            "topic": payload.topic,
            "questions": questions,
            "message": f"Successfully generated {len(questions)} questions with Gemini 2.5 Flash"
        }
    except Exception as e:
        logger.error(f"Error generating quiz from topic: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@ai_router.post("/generate_from_pdf")
async def generate_from_pdf(
    file: UploadFile = File(...),
    topic: Optional[str] = Form(None),
    num_questions: int = Form(5),
    difficulty: str = Form("Medium"),
    question_type: str = Form("Single")
):
    try:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are supported.")

        content = await file.read()
        if len(content) == 0:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")

        res = await process_pdf_and_generate_quiz(
            pdf_bytes=content,
            filename=file.filename,
            topic=topic,
            num_questions=num_questions,
            difficulty=difficulty,
            question_type=question_type
        )

        if not res.get("success"):
            raise HTTPException(status_code=400, detail=res.get("message", "PDF processing failed"))

        return res
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating quiz from PDF: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
