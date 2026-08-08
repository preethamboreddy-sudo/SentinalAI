from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload

from app.models.control import Control
from app.models.policy import Policy
from app.models.verification import VerificationResult, VerificationResultStatus, VerificationRun, VerificationRunSource, VerificationRunStatus


class VerificationService:
    def create_run(self, db: Session, policy_id: str, verification_source: VerificationRunSource) -> VerificationRun:
        if not db.get(Policy, policy_id):
            raise HTTPException(404, "Policy not found.")
        run = VerificationRun(policy_id=policy_id, verification_source=verification_source)
        db.add(run)
        db.commit()
        db.refresh(run)
        return run

    def update_run_status(self, db: Session, run: VerificationRun, status: VerificationRunStatus) -> VerificationRun:
        run.status = status
        now = datetime.now(UTC)
        if status == VerificationRunStatus.RUNNING and run.started_at is None:
            run.started_at = now
        if status in {VerificationRunStatus.COMPLETED, VerificationRunStatus.FAILED}:
            run.completed_at = now
        db.commit()
        db.refresh(run)
        return run

    def record_result(self, db: Session, run: VerificationRun, control_id: str, status: VerificationResultStatus = VerificationResultStatus.NOT_VERIFIED, summary: str | None = None, evidence_reference: dict | None = None) -> VerificationResult:
        control = db.get(Control, control_id)
        if not control:
            raise HTTPException(404, "Control not found.")
        if control.policy_id != run.policy_id:
            raise ValueError("Control does not belong to the verification run policy.")
        if run.verification_source == VerificationRunSource.UNKNOWN and status in {VerificationResultStatus.PASS, VerificationResultStatus.FAIL}:
            raise ValueError("PASS and FAIL require an operational verification source.")
        result = VerificationResult(verification_run=run, control=control, status=status, summary=summary, evidence_reference=evidence_reference, verified_at=datetime.now(UTC) if status in {VerificationResultStatus.PASS, VerificationResultStatus.FAIL} else None)
        db.add(result)
        db.commit()
        db.refresh(result)
        return result

    def list_runs(self, db: Session) -> list[VerificationRun]:
        return db.query(VerificationRun).order_by(VerificationRun.created_at.desc()).all()

    def get_run(self, db: Session, run_id: str) -> VerificationRun | None:
        return db.query(VerificationRun).options(joinedload(VerificationRun.results)).filter(VerificationRun.id == run_id).first()

    def latest_run(self, db: Session, policy_id: str) -> VerificationRun | None:
        return db.query(VerificationRun).filter(VerificationRun.policy_id == policy_id).order_by(VerificationRun.created_at.desc()).first()

    def results_for_control(self, db: Session, control_id: str) -> list[VerificationResult]:
        return db.query(VerificationResult).filter(VerificationResult.control_id == control_id).order_by(VerificationResult.created_at.desc()).all()