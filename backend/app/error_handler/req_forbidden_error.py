from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from ..config.logger import logger

async def forbidden_error(request: Request, exc: HTTPException):
    print(f"Status Code: {exc.status_code}")
    print(f"Detail: {exc.detail}")
    print(f"URL: {request.url}")

    return JSONResponse(
        status_code=exc.status_code,
        content={"message": exc.detail},
    )