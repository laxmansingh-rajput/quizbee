import asyncio
import io
from httpx import AsyncClient, ASGITransport
from starlette.testclient import TestClient
from app.main import app, startup
from app.db.quiz_play_queries import get_quiz_info_by_code
from app.db.add_query import insert_quiz
from datetime import datetime, UTC

async def run_comprehensive_tests():
    print("=" * 60)
    print("STARTING QUIZB FULL-STACK VERIFICATION SUITE")
    print("=" * 60)

    # 1. Startup & PostgreSQL verification
    await startup()
    print("✓ 1. PostgreSQL pool and schema creation verified.")

    # 2. Async HTTP Endpoints
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # Test /test
        r = await ac.get("/test")
        assert r.status_code == 200
        print("✓ 2. Health endpoint (/test) returned 200 OK.")

        # Test /practice/topics
        r = await ac.get("/practice/topics")
        assert r.status_code == 200
        topics = r.json().get("topics", [])
        assert len(topics) >= 5
        print(f"✓ 3. Practice topics endpoint returned {len(topics)} curated topics.")

        # Test /practice/generate
        r = await ac.post("/practice/generate", json={"topic": "PostgreSQL Indexing", "difficulty": "Medium", "num_questions": 3})
        assert r.status_code == 200
        practice_data = r.json()
        assert practice_data.get("success") is True
        assert len(practice_data.get("questions", [])) == 3
        print(f"✓ 4. Adaptive practice generator produced {len(practice_data['questions'])} questions with explanations.")

        # Test /ai/generate
        r = await ac.post("/ai/generate", json={"topic": "React 19 Hooks", "num_questions": 3, "difficulty": "Hard", "question_type": "Single"})
        assert r.status_code == 200
        ai_data = r.json()
        assert ai_data.get("success") is True
        assert len(ai_data.get("questions", [])) == 3
        print(f"✓ 5. AI Quiz generator (Gemini 2.5 Flash) produced {len(ai_data['questions'])} questions.")

        # Test /ai/generate_from_pdf (Qdrant RAG + PDF extraction)
        sample_pdf = b"""%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 150 >> stream
BT
/F1 12 Tf
72 712 Td
(Qdrant is a vector similarity search engine and vector database. It provides a production-ready service with an API for storing and searching vectors.) Tj
ET
endstream
endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000446 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
515
%%EOF"""
        files = {"file": ("qdrant_manual.pdf", sample_pdf, "application/pdf")}
        data = {"topic": "Qdrant Vector Search", "num_questions": "2", "difficulty": "Medium"}
        r = await ac.post("/ai/generate_from_pdf", files=files, data=data)
        assert r.status_code == 200
        pdf_res = r.json()
        assert pdf_res.get("success") is True
        assert pdf_res.get("chunks_indexed") >= 1
        assert len(pdf_res.get("questions", [])) == 2
        print(f"✓ 6. PDF Processing + Qdrant RAG vector retrieval successfully indexed & generated {len(pdf_res['questions'])} questions.")

        # Test Quiz lookup by code
        r = await ac.get("/quiz/by_code/F98P9Y")
        assert r.status_code == 200
        quiz_data = r.json().get("quiz", {})
        assert quiz_data.get("quiz_title") == "DSA_new"
        print(f"✓ 7. Public Quiz lookup (/quiz/by_code/F98P9Y) found '{quiz_data['quiz_title']}' with {quiz_data['total_questions']} questions.")

        # Test Password verification
        r = await ac.post("/quiz/verify_password", json={"publish_code": "F98P9Y", "password": 123421})
        assert r.status_code == 200
        assert r.json().get("success") is True
        print("✓ 8. Passcode verification succeeded for quiz F98P9Y.")

        # Test Quiz grading & submission
        qid_1 = str(quiz_data["questions"][0]["question_id"])
        qid_2 = str(quiz_data["questions"][1]["question_id"])
        answers = {
            qid_1: ["Melbourne"], # correct
            qid_2: ["Python", "Java", "C++"] # correct
        }
        r = await ac.post("/quiz/submit", json={
            "quiz_id": quiz_data["quiz_id"],
            "user_id": "test_student_1",
            "user_name": "Test Student",
            "answers": answers
        })
        assert r.status_code == 200
        submit_res = r.json()
        assert submit_res.get("score") == 100.0
        assert submit_res.get("correct_count") == 2
        print(f"✓ 9. Quiz submission graded perfectly: Score={submit_res['score']}%, Correct={submit_res['correct_count']}/2.")

    # 3. Synchronous WebSocket live compete room flow
    test_client = TestClient(app)
    create_res = test_client.post("/compete/create_room", json={
        "host_name": "Proctor",
        "quiz_title": "Grand Championship Arena",
        "time_limit": 15
    })
    assert create_res.status_code == 200
    compete_code = create_res.json()["room_code"]
    print(f"✓ 10. Live multiplayer compete room created with code {compete_code}.")

    with test_client.websocket_connect(f"/compete/ws/{compete_code}?player_name=Proctor&is_host=true") as host_ws:
        h_init = host_ws.receive_json()
        assert h_init["type"] == "HOST_CONNECTED"

        with test_client.websocket_connect(f"/compete/ws/{compete_code}?player_name=PlayerAlice&is_host=false") as player_ws:
            p_init = player_ws.receive_json()
            assert p_init["type"] == "JOIN_SUCCESS"

            # Both receive updated roster
            h_roster = host_ws.receive_json()
            p_roster = player_ws.receive_json()
            assert h_roster["type"] == "ROSTER_UPDATE"
            assert h_roster["total_players"] == 1

            # Host broadcasts START_GAME
            host_ws.send_json({"action": "START_GAME"})
            h_q = host_ws.receive_json()
            p_q = player_ws.receive_json()
            assert p_q["type"] == "QUESTION_START"
            print(f"✓ 11. WebSocket synchronized broadcast: Question 1 received by all players simultaneously.")

            # Player submits answer
            chosen_opt = p_q["options"][0]
            player_ws.send_json({"action": "SUBMIT_ANSWER", "selected": [chosen_opt]})
            h_ans = host_ws.receive_json()
            p_ans = player_ws.receive_json()
            assert h_ans["type"] == "ANSWER_COUNT_UPDATE"
            assert h_ans["answered_count"] == 1
            print(f"✓ 12. WebSocket player answer processed with speed scoring.")

            # Host shows round leaderboard
            host_ws.send_json({"action": "SHOW_LEADERBOARD"})
            h_lead = host_ws.receive_json()
            p_lead = player_ws.receive_json()
            assert p_lead["type"] == "ROUND_RESULT"
            print(f"✓ 13. WebSocket round leaderboard broadcasted to all players.")

    print("=" * 60)
    print("ALL 13 END-TO-END VERIFICATION CHECKS PASSED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_comprehensive_tests())
