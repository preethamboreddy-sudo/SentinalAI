from datetime import UTC, datetime

from fastapi import APIRouter

from app.core.database import check_database_connection
from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    db_ok, db_status = check_database_connection()

    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service="running",
        database=db_status if db_ok else f"unavailable: {db_status}",
        timestamp=datetime.now(UTC),
    )
