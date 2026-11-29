from fastapi import APIRouter 
from ..services.creation import addQuiz, get_creation, delete_creation, host_saved_quiz

quiz_routes = APIRouter()

quiz_routes.add_api_route("/add_quiz", addQuiz, methods=["POST"])
quiz_routes.add_api_route("/get_creation", get_creation, methods=["GET"])
quiz_routes.add_api_route("/delete_creation", delete_creation, methods=["DELETE"])
quiz_routes.add_api_route("/host_saved_quiz", host_saved_quiz, methods=["POST"])
