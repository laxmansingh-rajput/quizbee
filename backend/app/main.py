from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from .utils.basic_utils import get_frontend_url
from .routes.quiz import quiz_routes
from .routes.quiz_play import quiz_play_router
from .routes.ai import ai_router
from .routes.compete import compete_router
from .routes.practice import practice_router
from .error_handler.req_validation_error import req_validation_error
from .error_handler.req_forbidden_error import forbidden_error
from .config import postgres
from .db.creation_queries import create_query_table
from .config.logger import logger

app = FastAPI(title="QuizB API", version="2.0.0")

@app.on_event("startup")
async def startup():
    try:
        pool = await postgres.getConnectionPool()
        if pool:
            async with pool.acquire() as connection:
                await create_query_table(connection)
    except Exception as e:
        logger.error(f"unable to setup connection and tables: {e}")

# CORS configuration allowing frontend origins
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]
frontend_env_url = get_frontend_url()
if frontend_env_url and frontend_env_url.rstrip("/") not in allowed_origins:
    allowed_origins.append(frontend_env_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all during dev/testing, supports web sockets and API calls
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(
    RequestValidationError,
    req_validation_error
)
app.add_exception_handler(HTTPException, forbidden_error)

# Test / Health Route
@app.get('/test')
def testRoute():
    return {"success": True, "message": "Server Running Fine", "service": "QuizB API"}

# Include all application routers
app.include_router(quiz_routes)
app.include_router(quiz_play_router)
app.include_router(ai_router)
app.include_router(compete_router)
app.include_router(practice_router)
