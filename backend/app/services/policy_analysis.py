import json
from datetime import UTC, datetime

from fastapi import HTTPException
from groq import Groq
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.ai_analysis import AIAnalysis, AIAnalysisStatus
from app.models.control import Control, ControlStatus
from app.models.evidence_requirement import EvidenceRequirement
from app.models.policy import Policy, PolicyStatus
from app.models.risk import Risk
from app.schemas.grc import PolicyAnalysisResult

SYSTEM_PROMPT = """You are a GRC policy analysis engine. Analyze ONLY the supplied policy text. Do not use external knowledge or invent facts, owners, teams, systems, evidence, or verification sources. Use null or UNKNOWN when unsupported. Extract every meaningful policy requirement as a control. Each control must include source_reference with the exact policy_id, nullable page/section only when unavailable, and source_text copied exactly from the policy. Return JSON only with this exact shape for every control: {"controls":[{"control_id":"AC-001","title":"...","description":"...","responsibility":null,"owner":null,"applicability":null,"risk":null,"risk_severity":"UNKNOWN","evidence_required":null,"verification_method":"UNKNOWN","verification_source":"UNKNOWN","monitoring_method":null,"confidence":0.0,"source_reference":{"policy_id":"exact supplied id","page":null,"section":null,"source_text":"exact copied policy sentence"}}]}. Allowed risk_severity: CRITICAL,HIGH,MEDIUM,LOW,UNKNOWN. Allowed verification_method: AUTOMATED,MANUAL,HYBRID,UNKNOWN. Allowed verification_source: GITHUB,HUMAN_REVIEW,VENDOR,DOCUMENT,PROCESS,UNKNOWN. Do not include reasoning or chain-of-thought."""

class PolicyAnalysisService:
    def analyze(self, db: Session, policy_id: str) -> AIAnalysis:
        policy = db.get(Policy, policy_id)
        if not policy: raise HTTPException(404, "Policy not found.")
        if policy.status != PolicyStatus.READY: raise HTTPException(409, "Only ready policies can be analyzed.")
        if not policy.extracted_text or not policy.extracted_text.strip(): raise HTTPException(409, "Policy has no extracted text to analyze.")
        existing = db.query(AIAnalysis).filter(AIAnalysis.policy_id==policy.id, AIAnalysis.status==AIAnalysisStatus.COMPLETED).order_by(AIAnalysis.created_at.desc()).first()
        if existing and existing.status == AIAnalysisStatus.COMPLETED:
            return existing
        analysis = AIAnalysis(policy_id=policy.id, status=AIAnalysisStatus.PROCESSING, model=settings.groq_model, analysis_version="review-1")
        db.add(analysis); db.commit(); db.refresh(analysis)
        try:
            response = Groq(api_key=settings.groq_api_key.get_secret_value()).chat.completions.create(
                model=settings.groq_model, response_format={"type":"json_object"}, temperature=0,
                messages=[{"role":"system","content":SYSTEM_PROMPT},{"role":"user","content":json.dumps({"policy_id":policy.id,"policy_text":policy.extracted_text})}],
            )
            result = PolicyAnalysisResult.model_validate_json(response.choices[0].message.content or "")
            self._validate_grounding(result, policy)
            controls = self._build_records(result, policy)
            db.add_all(controls)
            analysis.status = AIAnalysisStatus.COMPLETED; analysis.completed_at = datetime.now(UTC)
            db.commit(); db.refresh(analysis)
            return analysis
        except HTTPException: raise
        except (ValidationError, ValueError, KeyError, json.JSONDecodeError) as exc:
            db.rollback(); analysis.status=AIAnalysisStatus.FAILED; analysis.error_message="The model returned invalid structured analysis."; db.add(analysis); db.commit(); raise HTTPException(422, "SentinelAI could not validate the policy analysis.") from exc
        except Exception as exc:
            db.rollback(); analysis.status=AIAnalysisStatus.FAILED; analysis.error_message="Policy analysis could not be completed."; db.add(analysis); db.commit(); raise HTTPException(502, "SentinelAI could not analyze this policy.") from exc

    def latest(self, db: Session, policy_id: str) -> AIAnalysis | None:
        return db.query(AIAnalysis).filter(AIAnalysis.policy_id==policy_id, AIAnalysis.status==AIAnalysisStatus.COMPLETED).order_by(AIAnalysis.created_at.desc()).first()

    @staticmethod
    def _validate_grounding(result: PolicyAnalysisResult, policy: Policy) -> None:
        for control in result.controls:
            source = control.source_reference
            if source.policy_id != policy.id or source.source_text not in (policy.extracted_text or ""):
                raise ValueError("Analysis source reference is not grounded in the policy.")

    @staticmethod
    def _build_records(result: PolicyAnalysisResult, policy: Policy) -> list[Control]:
        records=[]
        for extracted in result.controls:
            control=Control(policy_id=policy.id, control_id=extracted.control_id, title=extracted.title, description=extracted.description, responsibility=extracted.responsibility, owner=extracted.owner, applicability=extracted.applicability, risk=extracted.risk, risk_severity=extracted.risk_severity, evidence_required=extracted.evidence_required, verification_method=extracted.verification_method, verification_source=extracted.verification_source, monitoring_method=extracted.monitoring_method, confidence=extracted.confidence, source_reference=extracted.source_reference.model_dump(), status=ControlStatus.REVIEW_REQUIRED)
            if extracted.risk: control.risks.append(Risk(title=extracted.risk, description=extracted.risk, severity=extracted.risk_severity))
            if extracted.evidence_required: control.evidence_requirements.append(EvidenceRequirement(title=f"Evidence for {extracted.title}", description=extracted.evidence_required))
            records.append(control)
        return records
