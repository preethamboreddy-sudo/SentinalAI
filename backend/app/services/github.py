import secrets
import time
from datetime import UTC, datetime

import httpx
import jwt
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.config import Settings, settings
from app.models.github import GitHubConnection, GitHubConnectionStatus, GitHubRepository
from app.schemas.github import GitHubIntegrationState


class GitHubService:
    """Server-side GitHub App client. Installation tokens are generated per request and never stored."""

    _pending_states: dict[str, float] = {}

    def __init__(self, app_settings: Settings = settings, client: httpx.Client | None = None):
        self.settings = app_settings
        self.client = client or httpx.Client(timeout=10.0, headers={"Accept": "application/vnd.github+json"})

    @property
    def configured(self) -> bool:
        return all((self.settings.github_app_id, self.settings.github_app_name, self.settings.github_redirect_uri, self.settings.github_private_key.get_secret_value()))

    def require_configured(self) -> None:
        if not self.configured:
            raise HTTPException(503, "GitHub integration is not configured.")

    def connection_url(self) -> str:
        self.require_configured()
        state = secrets.token_urlsafe(32)
        self._pending_states[state] = time.monotonic() + 600
        return f"https://github.com/apps/{self.settings.github_app_name}/installations/new?state={state}"

    def validate_state(self, state: str | None) -> None:
        expires_at = self._pending_states.pop(state or "", 0)
        if expires_at < time.monotonic():
            raise HTTPException(400, "GitHub authorization state is invalid or expired.")

    def app_jwt(self) -> str:
        self.require_configured()
        now = int(time.time())
        return jwt.encode({"iat": now - 60, "exp": now + 540, "iss": self.settings.github_app_id}, self.settings.github_private_key.get_secret_value(), algorithm="RS256")

    def request(self, method: str, path: str, token: str | None = None) -> dict:
        headers = {"Authorization": f"Bearer {token or self.app_jwt()}", "X-GitHub-Api-Version": "2022-11-28"}
        response = self.client.request(method, f"https://api.github.com{path}", headers=headers)
        if response.is_error:
            raise HTTPException(502, "GitHub could not complete the requested operation.")
        return response.json()

    def validate_installation(self, installation_id: int) -> dict:
        installation = self.request("GET", f"/app/installations/{installation_id}")
        account = installation.get("account") or {}
        if not account.get("id") or not account.get("login"):
            raise HTTPException(502, "GitHub returned incomplete installation information.")
        return installation

    def save_connection(self, db: Session, installation: dict) -> GitHubConnection:
        account = installation["account"]
        installation_id = int(installation["id"])
        connection = db.query(GitHubConnection).filter_by(github_installation_id=installation_id).first()
        if not connection:
            connection = GitHubConnection(github_installation_id=installation_id)
            db.add(connection)
        connection.github_account_id = int(account["id"])
        connection.github_account_login = account["login"]
        connection.account_type = account.get("type")
        connection.status = GitHubConnectionStatus.CONNECTED
        connection.disconnected_at = None
        db.commit(); db.refresh(connection)
        return connection

    def installation_token(self, installation_id: int) -> str:
        payload = self.request("POST", f"/app/installations/{installation_id}/access_tokens")
        token = payload.get("token")
        if not token:
            raise HTTPException(502, "GitHub did not issue an installation access token.")
        return token

    def discover_repositories(self, db: Session, connection: GitHubConnection) -> list[GitHubRepository]:
        if connection.status != GitHubConnectionStatus.CONNECTED:
            raise HTTPException(409, "GitHub is not connected.")
        token = self.installation_token(connection.github_installation_id)
        payload = self.request("GET", "/installation/repositories?per_page=100", token)
        repositories = payload.get("repositories")
        if not isinstance(repositories, list):
            raise HTTPException(502, "GitHub returned invalid repository data.")
        discovered_ids: set[int] = set()
        for item in repositories:
            if not all(key in item for key in ("id", "name", "full_name", "private", "html_url")) or not isinstance(item.get("owner"), dict):
                continue
            repository_id = int(item["id"]); discovered_ids.add(repository_id)
            repository = db.query(GitHubRepository).filter_by(github_repository_id=repository_id).first()
            if not repository:
                repository = GitHubRepository(github_connection_id=connection.id, github_repository_id=repository_id, owner=item["owner"].get("login", ""), name=item["name"], full_name=item["full_name"], private=bool(item["private"]), default_branch=item.get("default_branch"), html_url=item["html_url"])
                db.add(repository)
            else:
                repository.github_connection_id = connection.id; repository.owner = item["owner"].get("login", ""); repository.name = item["name"]; repository.full_name = item["full_name"]; repository.private = bool(item["private"]); repository.default_branch = item.get("default_branch"); repository.html_url = item["html_url"]
        db.query(GitHubRepository).filter(GitHubRepository.github_connection_id == connection.id, GitHubRepository.github_repository_id.not_in(discovered_ids or {-1})).delete(synchronize_session=False)
        db.commit()
        return db.query(GitHubRepository).filter_by(github_connection_id=connection.id).order_by(GitHubRepository.full_name).all()

    def status(self, db: Session) -> dict:
        if not self.configured:
            return {"configured": False, "state": GitHubIntegrationState.NOT_CONFIGURED, "repository_count": 0, "message": "GitHub integration is not configured."}
        connection = db.query(GitHubConnection).filter_by(status=GitHubConnectionStatus.CONNECTED).order_by(GitHubConnection.updated_at.desc()).first()
        if not connection:
            return {"configured": True, "state": GitHubIntegrationState.DISCONNECTED, "repository_count": 0}
        return {"configured": True, "state": GitHubIntegrationState.CONNECTED, "connection_status": connection.status, "account_login": connection.github_account_login, "account_type": connection.account_type, "repository_count": len(connection.repositories)}

    def disconnect(self, db: Session) -> None:
        connection = db.query(GitHubConnection).filter_by(status=GitHubConnectionStatus.CONNECTED).first()
        if connection:
            connection.status = GitHubConnectionStatus.DISCONNECTED
            connection.disconnected_at = datetime.now(UTC)
            db.commit()
