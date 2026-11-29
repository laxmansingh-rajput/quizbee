import json
import time
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from ..services.compete_ws import manager, LiveRoom
from ..config.logger import logger
from ..db.quiz_play_queries import get_quiz_info_by_code
from ..services.ai_service import generate_quiz_questions

compete_router = APIRouter(prefix="/compete", tags=["compete"])

class CreateRoomRequest(BaseModel):
    host_name: str = Field(default="Host")
    quiz_title: str = Field(default="Live Match")
    quiz_code: Optional[str] = None
    questions: Optional[List[Dict[str, Any]]] = None
    time_limit: int = Field(default=20, ge=5, le=120)

@compete_router.post("/create_room")
async def create_compete_room(payload: CreateRoomRequest):
    questions = payload.questions or []
    quiz_title = payload.quiz_title

    # If quiz_code is provided, load questions from database
    if payload.quiz_code and not questions:
        res = await get_quiz_info_by_code(payload.quiz_code, include_answers=True)
        if res.get("success"):
            quiz_data = res["quiz"]
            quiz_title = quiz_data["quiz_title"]
            questions = [
                {
                    "question": q["question"],
                    "option": q["options"],
                    "correct_option": q.get("correct_option", [q["options"][0]]),
                    "question_type": q.get("question_type", "Single")
                }
                for q in quiz_data["questions"]
            ]

    # If still no questions, generate dynamic questions for match
    if not questions:
        questions = await generate_quiz_questions(
            topic=quiz_title,
            num_questions=5,
            difficulty="Medium",
            question_type="Single"
        )

    room = manager.create_room(
        host_name=payload.host_name,
        quiz_title=quiz_title,
        questions=questions,
        time_limit=payload.time_limit
    )

    return {
        "success": True,
        "room_code": room.room_code,
        "quiz_title": room.quiz_title,
        "total_questions": len(room.questions),
        "time_limit": room.time_limit,
        "message": "Live compete room created"
    }

@compete_router.get("/room/{room_code}")
async def get_room_details(room_code: str):
    room = manager.get_room(room_code)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return {
        "success": True,
        "room_code": room.room_code,
        "quiz_title": room.quiz_title,
        "state": room.state,
        "total_players": len(room.players),
        "total_questions": len(room.questions),
        "current_index": room.current_index,
        "time_limit": room.time_limit
    }

@compete_router.websocket("/ws/{room_code}")
async def compete_websocket_endpoint(
    websocket: WebSocket,
    room_code: str,
    player_name: str = Query("Player"),
    player_id: str = Query(""),
    is_host: bool = Query(False)
):
    await websocket.accept()
    room = manager.get_room(room_code)

    if not room:
        await websocket.send_text(json.dumps({
            "type": "ERROR",
            "message": f"Room '{room_code}' does not exist."
        }))
        await websocket.close()
        return

    pid = player_id if player_id else f"p_{int(time.time()*1000)}"

    try:
        if is_host:
            room.host_ws = websocket
            await websocket.send_text(json.dumps({
                "type": "HOST_CONNECTED",
                "room_code": room.room_code,
                "quiz_title": room.quiz_title,
                "players": room.get_roster(),
                "total_questions": len(room.questions),
                "state": room.state
            }))
            logger.info(f"Host '{player_name}' connected to room {room_code}")
        else:
            room.players[pid] = {
                "name": player_name,
                "score": 0,
                "ws": websocket,
                "answered": False,
                "last_answer_correct": False
            }
            logger.info(f"Player '{player_name}' ({pid}) joined room {room_code}")
            
            # Send initial state to player
            await websocket.send_text(json.dumps({
                "type": "JOIN_SUCCESS",
                "player_id": pid,
                "name": player_name,
                "room_code": room.room_code,
                "quiz_title": room.quiz_title,
                "state": room.state,
                "current_index": room.current_index
            }))

            # Broadcast new player roster to all
            await room.broadcast({
                "type": "ROSTER_UPDATE",
                "players": room.get_roster(),
                "total_players": len(room.players)
            })

        while True:
            text = await websocket.receive_text()
            data = json.loads(text)
            action = data.get("action")

            if is_host:
                if action == "START_GAME" or action == "NEXT_QUESTION":
                    room.current_index += 1
                    if room.current_index < len(room.questions):
                        room.state = "QUESTION"
                        room.question_start_time = time.time()
                        
                        # Reset answered flag
                        for p in room.players.values():
                            p["answered"] = False

                        curr_q = room.questions[room.current_index]
                        await room.broadcast({
                            "type": "QUESTION_START",
                            "index": room.current_index,
                            "total": len(room.questions),
                            "question": curr_q.get("question"),
                            "options": curr_q.get("option", []),
                            "question_type": curr_q.get("question_type", "Single"),
                            "time_limit": room.time_limit
                        })
                    else:
                        room.state = "FINISHED"
                        await room.broadcast({
                            "type": "GAME_FINISHED",
                            "final_leaderboard": room.get_roster()
                        })

                elif action == "SHOW_LEADERBOARD":
                    room.state = "LEADERBOARD"
                    curr_q = room.questions[room.current_index] if 0 <= room.current_index < len(room.questions) else {}
                    await room.broadcast({
                        "type": "ROUND_RESULT",
                        "correct_option": curr_q.get("correct_option", []),
                        "leaderboard": room.get_roster()
                    })

            else:
                # Player Actions
                if action == "SUBMIT_ANSWER":
                    if room.state == "QUESTION" and 0 <= room.current_index < len(room.questions):
                        pdata = room.players.get(pid)
                        if pdata and not pdata.get("answered", False):
                            pdata["answered"] = True
                            user_ans = data.get("selected", [])
                            if isinstance(user_ans, str):
                                user_ans = [user_ans]
                            
                            curr_q = room.questions[room.current_index]
                            correct_opts = curr_q.get("correct_option", [])
                            
                            is_correct = set(map(str.strip, user_ans)) == set(map(str.strip, correct_opts))
                            pdata["last_answer_correct"] = is_correct

                            if is_correct:
                                elapsed = max(0.0, time.time() - room.question_start_time)
                                # Speed bonus calculation: up to 1000 points
                                bonus = max(0, int(1000 * (1 - (elapsed / room.time_limit))))
                                pts = 500 + bonus
                                pdata["score"] += pts

                            # Notify host of answer count
                            answered_count = sum(1 for p in room.players.values() if p.get("answered"))
                            await room.broadcast({
                                "type": "ANSWER_COUNT_UPDATE",
                                "answered_count": answered_count,
                                "total_players": len(room.players)
                            })

    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected: {player_name} ({pid})")
        if not is_host and pid in room.players:
            del room.players[pid]
            await room.broadcast({
                "type": "ROSTER_UPDATE",
                "players": room.get_roster(),
                "total_players": len(room.players)
            })
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
