from pydantic import BaseModel, ConfigDict, Field, field_validator
from app.models.ai_analysis import AIAnalysisStatus
from app.models.control import ControlStatus, RiskSeverity, VerificationMethod, VerificationSource
from app.models.evidence_requirement import EvidenceRequirementStatus, EvidenceSource, EvidenceType
from app.models.risk import RiskStatus

class SourceReference(BaseModel):
    policy_id: str
    page: int | None = Field(default=None, ge=1)
    section: str | None = None
    source_text: str = Field(min_length=1)

class ControlExtraction(BaseModel):
    control_id: str = Field(min_length=1, max_length=64)
    title: str = Field(min_length=1, max_length=255)
    description: str = Field(min_length=1)
    responsibility: str | None = None
    owner: str | None = None
    applicability: str | None = None
    risk: str | None = None
    risk_severity: RiskSeverity = RiskSeverity.UNKNOWN
    evidence_required: str | None = None
    verification_method: VerificationMethod = VerificationMethod.UNKNOWN
    verification_source: VerificationSource = VerificationSource.UNKNOWN
    monitoring_method: str | None = None
    confidence: float = Field(ge=0.0, le=1.0)
    source_reference: SourceReference

class PolicyAnalysisResult(BaseModel):
    controls: list[ControlExtraction]

class ControlResponse(ControlExtraction):
    model_config = ConfigDict(from_attributes=True)
    id: str
    policy_id: str
    status: ControlStatus

class RiskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str; control_id: str; title: str; description: str | None; severity: RiskSeverity; likelihood: float | None; impact: float | None; priority: float | None; status: RiskStatus

class EvidenceRequirementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str; control_id: str; title: str; description: str | None; evidence_type: EvidenceType; source: EvidenceSource; frequency: str | None; required: bool; status: EvidenceRequirementStatus

class AIAnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str; policy_id: str; status: AIAnalysisStatus; model: str | None; analysis_version: str | None; error_message: str | None
