from sqlalchemy.orm import Session
from app.models.policy import Policy,PolicyStatus
from app.services.document_extraction import DocumentExtractionError,DocumentExtractionService
from app.services.storage import StorageService
class PolicyService:
 def __init__(self,storage:StorageService,extractor:DocumentExtractionService): self.storage,self.extractor=storage,extractor
 def create(self,db:Session,*,filename,file_type,content,title=None):
  p=Policy(title=((title or filename.rsplit(".",1)[0]).strip() or "Untitled policy")[:255],original_filename=filename,file_type=file_type,file_size=len(content),storage_reference=self.storage.save(filename,content),status=PolicyStatus.PROCESSING); db.add(p); db.commit(); db.refresh(p)
  try: p.extracted_text=self.extractor.extract(content,file_type); p.status=PolicyStatus.READY
  except DocumentExtractionError as e: p.status=PolicyStatus.FAILED; p.processing_error=str(e)
  db.commit(); db.refresh(p); return p
 def list(self,db): return db.query(Policy).order_by(Policy.created_at.desc()).all()
 def get(self,db,id): return db.get(Policy,id)
