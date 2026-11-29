from ..models.quiz import Quiz
from datetime import datetime, UTC
from fastapi_clerk_auth import HTTPAuthorizationCredentials
from fastapi import Depends
from fastapi.exceptions import HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from ..services.Clerk_services import clerk_auth_guard
from ..db.add_query import insert_quiz
from ..db.read_user_query import get_creation_from_db
from ..db.delete_query import delete_quiz
from ..db.quiz_play_queries import host_saved_quiz_in_db
from ..config.logger import logger
from ..utils.basic_utils import get_secret_sting
import traceback

class HostSavedQuizPayload(BaseModel):
    quiz_id: int
    title: Optional[str] = None
    start: datetime
    end: datetime
    password: int
    quiz_duration: int

async def addQuiz(quizData: Quiz, credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)):
    try:
        quiz = quizData.model_dump()
        user_id = credentials.decoded.get("sub", "unknown")
        quiz_string = get_secret_sting(6)

        payload = {
            'quiz_title': quiz['quiz_title'], 
            'published_date': datetime.now(UTC), 
            'quiz_type': quiz['quiz_type'], 
            'start_date': quiz['start'], 
            'expiry_date': quiz['end'], 
            'quiz_duration': quiz['quiz_duration'], 
            'quiz_password': quiz['password'], 
            'publish_code': None if quiz['quiz_type'] == 'Saved' else quiz_string
        }

        status = await insert_quiz(payload, quiz['questions'], user_id)

        if status.get('success'):
            return {
                'success': True,
                'quiz_id': status.get('quiz_id'),
                'publish_code': payload['publish_code'],
                'message': 'Quiz added successfully'
            }
        else: 
            raise HTTPException(status_code=400, detail=status.get('message', 'Failed to add quiz'))
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"unable to process addQuiz: {e}")
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

async def host_saved_quiz(payload: HostSavedQuizPayload, credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)):
    try:
        user_id = credentials.decoded.get("sub", "unknown")
        publish_code = get_secret_sting(6)

        status = await host_saved_quiz_in_db(
            quiz_id=payload.quiz_id,
            user_id=user_id,
            start_date=payload.start,
            expiry_date=payload.end,
            duration=payload.quiz_duration,
            password=payload.password,
            publish_code=publish_code
        )

        if status.get('success'):
            return {
                'success': True,
                'publish_code': publish_code,
                'message': 'Quiz hosted successfully'
            }
        else:
            raise HTTPException(status_code=400, detail=status.get('message', 'Failed to host quiz'))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error hosting saved quiz: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    
async def get_creation(credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)):
    try:
        user_id = credentials.decoded.get("sub", "unknown")
        status = await get_creation_from_db(user_id)
        if status.get('success'):
            return {
                'success': True,
                'data': status['data'],
                'message': 'Received data successfully'
            }
        else: 
            raise HTTPException(status_code=400, detail=status.get('message', 'Failed to fetch creations'))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"unable to process get_creation: {e}")
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
    
async def delete_creation(quiz_id: int, credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)):
    try:
        user_id = credentials.decoded.get("sub", "unknown")
        status = await delete_quiz(user_id, quiz_id)
        if status.get('success'):
            return {
                'success': True,
                'message': status['message']
            }
        else: 
            raise HTTPException(status_code=400, detail=status.get('message', 'Failed to delete quiz'))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"unable to process delete_creation: {e}")
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
