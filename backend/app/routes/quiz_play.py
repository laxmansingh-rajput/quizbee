from fastapi import APIRouter
from ..services.quiz_play import (
    get_quiz_by_code_endpoint,
    verify_password_endpoint,
    submit_quiz_endpoint
)

quiz_play_router = APIRouter(prefix="/quiz", tags=["quiz_play"])

quiz_play_router.add_api_route("/by_code/{publish_code}", get_quiz_by_code_endpoint, methods=["GET"])
quiz_play_router.add_api_route("/verify_password", verify_password_endpoint, methods=["POST"])
quiz_play_router.add_api_route("/submit", submit_quiz_endpoint, methods=["POST"])
