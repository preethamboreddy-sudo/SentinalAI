from datetime import datetime

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker

import app.models
from app.core.database import Base
from app.main import app
from app.models.control import Control
from app.models.policy import Policy, PolicyStatus
from app.models.verification import VerificationResult, VerificationResultStatus, VerificationRun, VerificationRunSource, VerificationRunStatus
from app.schemas.verification import VerificationResultResponse, VerificationRunCreate
from app.services.verification import VerificationService


def policy():
    return Policy(title="Security", original_filename="security.txt", file_type="txt", file_size=1, storage_reference="test/security", status=PolicyStatus.READY)


def control(policy):
    return Control(policy=policy, control_id="AC-001", title="MFA", description="Require MFA", confidence=0.7, source_reference={"policy_id": "x", "source_text": "MFA"})


@pytest.fixture
def db():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    yield session
    session.close()


def test_run_schema_accepts_enums_and_rejects_invalid_status_or_source():
    assert VerificationRunCreate(policy_id="policy-1", verification_source="MANUAL").verification_source == VerificationRunSource.MANUAL
    with pytest.raises(ValidationError):
        VerificationRunCreate(policy_id="policy-1", verification_source="SLACK")
    with pytest.raises(ValidationError):
        VerificationResultResponse(id="result-1", verification_run_id="run-1", control_id="control-1", status="UNKNOWN", summary=None, verified_at=None, evidence_reference=None, created_at=datetime.now())


def test_result_schema_accepts_not_verified():
    response = VerificationResultResponse(id="result-1", verification_run_id="run-1", control_id="control-1", status="NOT_VERIFIED", summary="No operational verification source configured.", verified_at=None, evidence_reference=None, created_at=datetime.now())
    assert response.status == VerificationResultStatus.NOT_VERIFIED


def test_result_requires_run_and_control_relationships(db):
    with pytest.raises(IntegrityError):
        db.add(VerificationResult(status=VerificationResultStatus.NOT_VERIFIED))
        db.commit()


def test_service_does_not_generate_pass_or_fail_without_source(db):
    p = policy(); c = control(p); db.add_all([p, c]); db.commit()
    run = VerificationService().create_run(db, p.id, VerificationRunSource.UNKNOWN)
    with pytest.raises(ValueError, match="operational verification source"):
        VerificationService().record_result(db, run, c.id, VerificationResultStatus.PASS)
    result = VerificationService().record_result(db, run, c.id)
    assert result.status == VerificationResultStatus.NOT_VERIFIED
    assert result.verified_at is None
    assert result.evidence_reference is None


def test_relationships_latest_history_and_cascade(db):
    p = policy(); c = control(p); db.add_all([p, c]); db.commit()
    service = VerificationService()
    run = service.create_run(db, p.id, VerificationRunSource.MANUAL)
    service.update_run_status(db, run, VerificationRunStatus.RUNNING)
    result = service.record_result(db, run, c.id)
    assert run.policy is p and result.verification_run is run and result.control is c
    assert service.latest_run(db, p.id).id == run.id
    assert service.results_for_control(db, c.id)[0].id == result.id
    db.delete(p); db.commit()
    assert db.query(VerificationRun).count() == 0
    assert db.query(VerificationResult).count() == 0


def test_verification_routes_are_registered():
    paths = {route.path for route in app.routes}
    assert {"/api/verifications", "/api/verifications/{verification_run_id}", "/api/controls/{control_id}/verification"} <= paths