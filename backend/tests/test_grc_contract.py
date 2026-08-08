import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

import app.models
from app.core.database import Base
from app.models.ai_analysis import AIAnalysis, AIAnalysisStatus
from app.models.control import Control, ControlStatus, RiskSeverity, VerificationMethod, VerificationSource
from app.models.evidence_requirement import EvidenceRequirement
from app.models.policy import Policy, PolicyStatus
from app.models.risk import Risk
from app.schemas.grc import ControlExtraction, PolicyAnalysisResult


def extraction(**overrides):
    data = {"control_id": "AC-001", "title": "MFA", "description": "Require MFA.", "confidence": 0.8, "source_reference": {"policy_id": "policy-1", "source_text": "MFA is required."}}
    data.update(overrides)
    return data


def policy():
    return Policy(title="Security", original_filename="security.txt", file_type="txt", file_size=1, storage_reference="test/security", status=PolicyStatus.READY)


def test_control_schema_accepts_unknown_and_null_owner():
    result = ControlExtraction(**extraction(owner=None))
    assert result.owner is None and result.risk_severity == RiskSeverity.UNKNOWN

@pytest.mark.parametrize("field,value", [("risk_severity", "SEVERE"), ("verification_method", "BOT"), ("verification_source", "SLACK")])
def test_control_schema_rejects_invalid_enums(field, value):
    with pytest.raises(ValidationError): ControlExtraction(**extraction(**{field: value}))

@pytest.mark.parametrize("confidence", [-0.1, 1.1])
def test_control_schema_rejects_invalid_confidence(confidence):
    with pytest.raises(ValidationError): ControlExtraction(**extraction(confidence=confidence))

def test_source_reference_is_required_and_must_include_text():
    with pytest.raises(ValidationError): ControlExtraction(**extraction(source_reference={"policy_id": "p"}))

def test_relationships_and_unique_control_id():
    engine=create_engine("sqlite:///:memory:"); Base.metadata.create_all(engine); db=sessionmaker(bind=engine)()
    p=policy(); c=Control(policy=p, control_id="AC-001", title="MFA", description="Require MFA", confidence=0.7, source_reference={"policy_id":"x","source_text":"MFA"}, status=ControlStatus.REVIEW_REQUIRED)
    c.risks.append(Risk(title="Account compromise")); c.evidence_requirements.append(EvidenceRequirement(title="MFA configuration")); db.add(p); db.commit()
    assert p.controls[0] is c and c.risks[0].control is c and c.evidence_requirements[0].control is c
    db.add(Control(policy=p,control_id="AC-001",title="Duplicate",description="x",confidence=0.2,source_reference={"policy_id":"x","source_text":"x"}));
    with pytest.raises(IntegrityError): db.commit()

def test_ai_analysis_status_contract():
    assert AIAnalysis(policy_id="p", status=AIAnalysisStatus.PENDING).status == AIAnalysisStatus.PENDING
    assert PolicyAnalysisResult(controls=[ControlExtraction(**extraction())]).controls[0].control_id == "AC-001"
