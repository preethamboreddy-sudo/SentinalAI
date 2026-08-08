from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.verification import VerificationResultResponse, VerificationRunCreate, VerificationRunDetailResponse, VerificationRunResponse
from app.services.verification import VerificationService

router = APIRouter()


@router.post("/verifications", response_model=VerificationRunResponse, status_code=status.HTTP_201_CREATED)
def create_verification_run(payload: VerificationRunCreate, db: Session = Depends(get_db)):
    return VerificationService().create_run(db, payload.policy_id, payload.verification_source)


@router.get("/verifications", response_model=list[VerificationRunResponse])
def list_verification_runs(db: Session = Depends(get_db)):
    return VerificationService().list_runs(db)


@router.get("/verifications/{verification_run_id}", response_model=VerificationRunDetailResponse)
def get_verification_run(verification_run_id: str, db: Session = Depends(get_db)):
    run = VerificationService().get_run(db, verification_run_id)
    if not run:
        raise HTTPException(404, "Verification run not found.")
    return run


@router.get("/controls/{control_id}/verification", response_model=list[VerificationResultResponse])
def control_verification_history(control_id: str, db: Session = Depends(get_db)):
    return VerificationService().results_for_control(db, control_id)