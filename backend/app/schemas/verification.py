from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict

from app.models.verification import VerificationResultStatus, VerificationRunSource, VerificationRunStatus


class VerificationRunCreate(BaseModel):
    policy_id: str
    verification_source: VerificationRunSource = VerificationRunSource.UNKNOWN


class VerificationResultResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    verification_run_id: str
    control_id: str
    status: VerificationResultStatus
    summary: str | None
    verified_at: datetime | None
    evidence_reference: dict[str, Any] | None
    created_at: datetime


class VerificationRunResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    policy_id: str
    status: VerificationRunStatus
    verification_source: VerificationRunSource
    started_at: datetime | None
    completed_at: datetime | None
    created_at: datetime


class VerificationRunDetailResponse(VerificationRunResponse):
    results: list[VerificationResultResponse]