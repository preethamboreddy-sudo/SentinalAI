from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.models.ai_analysis import AIAnalysisStatus
from app.schemas.grc import ControlResponse, EvidenceRequirementResponse, RiskResponse
class AnalysisStartResponse(BaseModel): id: str; status: AIAnalysisStatus
class AnalysisDetailResponse(BaseModel):
 model_config=ConfigDict(from_attributes=True)
 id: str; policy_id: str; status: AIAnalysisStatus; model: str|None; analysis_version: str|None; error_message: str|None; created_at: datetime; completed_at: datetime|None
 controls: list[ControlResponse]; risks: list[RiskResponse]; evidence_requirements: list[EvidenceRequirementResponse]
