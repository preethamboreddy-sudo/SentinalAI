from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.control import Control
from app.schemas.analysis import AnalysisDetailResponse, AnalysisStartResponse
from app.services.policy_analysis import PolicyAnalysisService
router=APIRouter()
@router.post('/policies/{policy_id}/analyze',response_model=AnalysisStartResponse)
def analyze(policy_id:str,db:Session=Depends(get_db)):
 analysis=PolicyAnalysisService().analyze(db,policy_id); return AnalysisStartResponse(id=analysis.id,status=analysis.status)
@router.get('/policies/{policy_id}/analysis',response_model=AnalysisDetailResponse)
def latest_analysis(policy_id:str,db:Session=Depends(get_db)):
 analysis=PolicyAnalysisService().latest(db,policy_id)
 if not analysis: raise HTTPException(404,'No policy analysis found.')
 controls=db.query(Control).filter(Control.policy_id==policy_id).all()
 risks=[risk for control in controls for risk in control.risks]
 evidence=[item for control in controls for item in control.evidence_requirements]
 return AnalysisDetailResponse(id=analysis.id,policy_id=analysis.policy_id,status=analysis.status,model=analysis.model,analysis_version=analysis.analysis_version,error_message=analysis.error_message,created_at=analysis.created_at,completed_at=analysis.completed_at,controls=controls,risks=risks,evidence_requirements=evidence)
