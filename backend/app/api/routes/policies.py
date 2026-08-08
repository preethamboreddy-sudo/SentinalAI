from typing import Annotated
from fastapi import APIRouter,Depends,File,Form,HTTPException,UploadFile,status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.policy import PolicyContentResponse,PolicyResponse
from app.services.document_extraction import DocumentExtractionService
from app.services.policy_service import PolicyService
from app.services.policy_validation import validate_upload
from app.services.storage import LocalStorageService
router=APIRouter()
def service(): return PolicyService(LocalStorageService(),DocumentExtractionService())
@router.post("/policies",response_model=PolicyResponse,status_code=status.HTTP_201_CREATED)
async def upload_policy(file:Annotated[UploadFile,File(...)],title:Annotated[str|None,Form()]=None,db:Session=Depends(get_db),policy_service:PolicyService=Depends(service)):
 content=await file.read(); name,kind=validate_upload(file,content); return policy_service.create(db,filename=name,file_type=kind,content=content,title=title)
@router.get("/policies",response_model=list[PolicyResponse])
def list_policies(db:Session=Depends(get_db)): return service().list(db)
@router.get("/policies/{policy_id}",response_model=PolicyResponse)
def get_policy(policy_id:str,db:Session=Depends(get_db)):
 p=service().get(db,policy_id)
 if not p: raise HTTPException(404,"Policy not found.")
 return p
@router.get("/policies/{policy_id}/content",response_model=PolicyContentResponse)
def content(policy_id:str,db:Session=Depends(get_db)):
 p=service().get(db,policy_id)
 if not p: raise HTTPException(404,"Policy not found.")
 if p.status.name!="READY" or not p.extracted_text: raise HTTPException(409,"Extracted policy content is not available.")
 return PolicyContentResponse(id=p.id,title=p.title,status=p.status,extracted_text=p.extracted_text)
