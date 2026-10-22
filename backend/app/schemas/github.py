from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field

from app.models.github import GitHubConnectionStatus


class GitHubIntegrationState(str, Enum):
    NOT_CONFIGURED = "NOT_CONFIGURED"
    DISCONNECTED = "DISCONNECTED"
    CONNECTED = "CONNECTED"
    ERROR = "ERROR"


class GitHubRepositoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    github_repository_id: int
    owner: str
    name: str
    full_name: str
    private: bool
    default_branch: str | None
    html_url: str
    updated_at: datetime


class GitHubStatusResponse(BaseModel):
    configured: bool
    state: GitHubIntegrationState
    connection_status: GitHubConnectionStatus | None = None
    account_login: str | None = None
    account_type: str | None = None
    repository_count: int = Field(ge=0, default=0)
    message: str | None = None
