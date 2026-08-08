import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import DateTime, Enum, Float, ForeignKey, JSON, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.evidence_requirement import EvidenceRequirement
    from app.models.policy import Policy
    from app.models.risk import Risk
    from app.models.verification import VerificationResult


class RiskSeverity(str, enum.Enum):
    CRITICAL = "CRITICAL"; HIGH = "HIGH"; MEDIUM = "MEDIUM"; LOW = "LOW"; UNKNOWN = "UNKNOWN"


class VerificationMethod(str, enum.Enum):
    AUTOMATED = "AUTOMATED"; MANUAL = "MANUAL"; HYBRID = "HYBRID"; UNKNOWN = "UNKNOWN"


class VerificationSource(str, enum.Enum):
    GITHUB = "GITHUB"; HUMAN_REVIEW = "HUMAN_REVIEW"; VENDOR = "VENDOR"; DOCUMENT = "DOCUMENT"; PROCESS = "PROCESS"; UNKNOWN = "UNKNOWN"


class ControlStatus(str, enum.Enum):
    DRAFT = "DRAFT"; REVIEW_REQUIRED = "REVIEW_REQUIRED"; ACTIVE = "ACTIVE"; INACTIVE = "INACTIVE"


class Control(Base):
    __tablename__ = "controls"
    __table_args__ = (UniqueConstraint("policy_id", "control_id", name="uq_controls_policy_control_id"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    policy_id: Mapped[str] = mapped_column(ForeignKey("policies.id", ondelete="CASCADE"), index=True, nullable=False)
    control_id: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    responsibility: Mapped[str | None] = mapped_column(String(255))
    owner: Mapped[str | None] = mapped_column(String(255))
    applicability: Mapped[str | None] = mapped_column(Text)
    risk: Mapped[str | None] = mapped_column(Text)
    risk_severity: Mapped[RiskSeverity] = mapped_column(Enum(RiskSeverity), default=RiskSeverity.UNKNOWN, nullable=False)
    evidence_required: Mapped[str | None] = mapped_column(Text)
    verification_method: Mapped[VerificationMethod] = mapped_column(Enum(VerificationMethod), default=VerificationMethod.UNKNOWN, nullable=False)
    verification_source: Mapped[VerificationSource] = mapped_column(Enum(VerificationSource), default=VerificationSource.UNKNOWN, nullable=False)
    monitoring_method: Mapped[str | None] = mapped_column(Text)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    source_reference: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    status: Mapped[ControlStatus] = mapped_column(Enum(ControlStatus), default=ControlStatus.REVIEW_REQUIRED, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    policy: Mapped["Policy"] = relationship(back_populates="controls")
    risks: Mapped[list["Risk"]] = relationship(back_populates="control", cascade="all, delete-orphan")
    evidence_requirements: Mapped[list["EvidenceRequirement"]] = relationship(back_populates="control", cascade="all, delete-orphan")
    verification_results: Mapped[list["VerificationResult"]] = relationship(back_populates="control", cascade="all, delete-orphan")
