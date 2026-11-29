import asyncio
import json
import time
from typing import Dict, List, Any, Optional
from fastapi import WebSocket, WebSocketDisconnect
from ..config.logger import logger
from ..utils.basic_utils import get_secret_sting

class LiveRoom:
    def __init__(self, room_code: str, host_name: str, quiz_title: str, questions: List[Dict[str, Any]], time_limit: int = 20):
        self.room_code = room_code
        self.host_name = host_name
        self.quiz_title = quiz_title
        self.questions = questions
        self.time_limit = time_limit  # seconds per question
        self.state = "LOBBY"  # LOBBY, QUESTION, LEADERBOARD, FINISHED
        self.current_index = -1
        self.question_start_time = 0.0

        self.host_ws: Optional[WebSocket] = None
        # player_id -> {"name": str, "score": int, "ws": WebSocket, "last_answer_correct": bool, "answered": bool}
        self.players: Dict[str, Dict[str, Any]] = {}

    def get_roster(self) -> List[Dict[str, Any]]:
        roster = []
        for pid, pdata in self.players.items():
            roster.append({
                "player_id": pid,
                "name": pdata["name"],
                "score": pdata["score"],
                "answered": pdata.get("answered", False)
            })
        roster.sort(key=lambda x: x["score"], reverse=True)
        return roster

    async def broadcast(self, message: Dict[str, Any]):
        disconnected = []
        payload = json.dumps(message)
        
        # Send to host
        if self.host_ws:
            try:
                await self.host_ws.send_text(payload)
            except Exception:
                pass

        # Send to players
        for pid, pdata in self.players.items():
            ws = pdata.get("ws")
            if ws:
                try:
                    await ws.send_text(payload)
                except Exception:
                    disconnected.append(pid)

        for pid in disconnected:
            if pid in self.players:
                del self.players[pid]

class LiveQuizManager:
    def __init__(self):
        self.rooms: Dict[str, LiveRoom] = {}

    def create_room(self, host_name: str, quiz_title: str, questions: List[Dict[str, Any]], time_limit: int = 20) -> LiveRoom:
        code = get_secret_sting(6).upper()
        room = LiveRoom(code, host_name, quiz_title, questions, time_limit)
        self.rooms[code] = room
        return room

    def get_room(self, code: str) -> Optional[LiveRoom]:
        return self.rooms.get(code.strip().upper())

    def remove_room(self, code: str):
        if code in self.rooms:
            del self.rooms[code]

manager = LiveQuizManager()
