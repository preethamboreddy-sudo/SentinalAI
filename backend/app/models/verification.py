import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import DateTime, Enum, ForeignKey, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.control import Control
    from app.models.policy import Policy


class VerificationRunStatus(str, enum.Enum):
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class VerificationRunSource(str, enum.Enum):
    GITHUB = "GITHUB"
    MANUAL = "MANUAL"
    SYSTEM = "SYSTEM"
    UNKNOWN = "UNKNOWN"


class VerificationResultStatus(str, enum.Enum):
    PASS = "PASS"
    FAIL = "FAIL"
    NOT_VERIFIED = "NOT_VERIFIED"
    ERROR = "ERROR"


class VerificationRun(Base):
    __tablename__ = "verification_runs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    policy_id: Mapped[str] = mapped_column(ForeignKey("policies.id", ondelete="CASCADE"), index=True, nullable=False)
    status: Mapped[VerificationRunStatus] = mapped_column(Enum(VerificationRunStatus), nullable=False, default=VerificationRunStatus.PENDING)
    verification_source: Mapped[VerificationRunSource] = mapped_column(Enum(VerificationRunSource), nullable=False, default=VerificationRunSource.UNKNOWN)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    policy: Mapped["Policy"] = relationship(back_populates="verification_runs")
    results: Mapped[list["VerificationResult"]] = relationship(back_populates="verification_run", cascade="all, delete-orphan")


class VerificationResult(Base):
    __tablename__ = "verification_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    verification_run_id: Mapped[str] = mapped_column(ForeignKey("verification_runs.id", ondelete="CASCADE"), index=True, nullable=False)
    control_id: Mapped[str] = mapped_column(ForeignKey("controls.id", ondelete="CASCADE"), index=True, nullable=False)
    status: Mapped[VerificationResultStatus] = mapped_column(Enum(VerificationResultStatus), nullable=False, default=VerificationResultStatus.NOT_VERIFIED)
    summary: Mapped[str | None] = mapped_column(Text)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    evidence_reference: Mapped[dict[str, Any] | None] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    verification_run: Mapped["VerificationRun"] = relationship(back_populates="results")
    control: Mapped["Control"] = relationship(back_populates="verification_results")
