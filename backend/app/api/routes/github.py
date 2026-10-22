from fastapi import APIRouter, Depends
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.github import GitHubConnection, GitHubConnectionStatus
from app.schemas.github import GitHubRepositoryResponse, GitHubStatusResponse
from app.services.github import GitHubService

router = APIRouter()


@router.get("/github/connect")
def connect_github():
    return RedirectResponse(GitHubService().connection_url(), status_code=302)


@router.get("/github/callback")
def github_callback(installation_id: int, state: str | None = None, db: Session = Depends(get_db)):
    service = GitHubService()
    service.validate_state(state)
    installation = service.validate_installation(installation_id)
    service.save_connection(db, installation)
    return RedirectResponse(f"{settings.frontend_url.rstrip('/')}/settings?github=connected", status_code=302)


@router.get("/github/status", response_model=GitHubStatusResponse)
def github_status(db: Session = Depends(get_db)):
    return GitHubService().status(db)


@router.get("/github/repositories", response_model=list[GitHubRepositoryResponse])
def github_repositories(db: Session = Depends(get_db)):
    service = GitHubService()
    service.require_configured()
    connection = db.query(GitHubConnection).filter_by(status=GitHubConnectionStatus.CONNECTED).first()
    if not connection:
        return []
    return service.discover_repositories(db, connection)


@router.post("/github/disconnect", status_code=204)
def disconnect_github(db: Session = Depends(get_db)):
    GitHubService().disconnect(db)
