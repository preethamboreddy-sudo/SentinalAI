import enum
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class GitHubConnectionStatus(str, enum.Enum):
    CONNECTED = "CONNECTED"
    DISCONNECTED = "DISCONNECTED"
    ERROR = "ERROR"


class GitHubConnection(Base):
    """A real GitHub App installation; credentials are never persisted."""

    __tablename__ = "github_connections"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    github_installation_id: Mapped[int] = mapped_column(Integer, unique=True, index=True, nullable=False)
    github_account_id: Mapped[int | None] = mapped_column(Integer)
    github_account_login: Mapped[str | None] = mapped_column(String(255))
    account_type: Mapped[str | None] = mapped_column(String(32))
    status: Mapped[GitHubConnectionStatus] = mapped_column(Enum(GitHubConnectionStatus), nullable=False, default=GitHubConnectionStatus.CONNECTED)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    disconnected_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    repositories: Mapped[list["GitHubRepository"]] = relationship(back_populates="connection", cascade="all, delete-orphan")


class GitHubRepository(Base):
    __tablename__ = "github_repositories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    github_connection_id: Mapped[str] = mapped_column(ForeignKey("github_connections.id", ondelete="CASCADE"), index=True, nullable=False)
    github_repository_id: Mapped[int] = mapped_column(Integer, unique=True, index=True, nullable=False)
    owner: Mapped[str] = mapped_column(String(255), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(512), nullable=False)
    private: Mapped[bool] = mapped_column(Boolean, nullable=False)
    default_branch: Mapped[str | None] = mapped_column(String(255))
    html_url: Mapped[str] = mapped_column(String(2048), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    connection: Mapped["GitHubConnection"] = relationship(back_populates="repositories")
