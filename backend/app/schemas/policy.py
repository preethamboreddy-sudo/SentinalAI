from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.models.policy import PolicyStatus
class PolicyResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)
    id:str; title:str; original_filename:str; file_type:str; file_size:int; status:PolicyStatus; processing_error:str|None=None; created_at:datetime; updated_at:datetime
class PolicyContentResponse(BaseModel): id:str; title:str; status:PolicyStatus; extracted_text:str
