from io import BytesIO
from pathlib import Path
from zipfile import BadZipFile,ZipFile
from fastapi import HTTPException,UploadFile
from app.core.config import settings
TYPES={".pdf":"pdf",".docx":"docx",".txt":"txt"}
MIMES={"pdf":{"application/pdf","application/x-pdf"},"docx":{"application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/zip"},"txt":{"text/plain","application/octet-stream"}}
def validate_upload(upload:UploadFile,content:bytes):
 name=Path(upload.filename or "").name.strip().replace("\x00",""); kind=TYPES.get(Path(name).suffix.lower())
 if not name: raise HTTPException(400,"A valid filename is required.")
 if not kind: raise HTTPException(400,"Unsupported file type. Upload a PDF, DOCX, or TXT file.")
 if not content: raise HTTPException(400,"The uploaded file is empty.")
 if len(content)>settings.max_upload_size_bytes: raise HTTPException(400,"The uploaded file exceeds the 10 MB size limit.")
 if upload.content_type and upload.content_type not in MIMES[kind]: raise HTTPException(400,"The file content type does not match a supported document format.")
 if kind=="pdf" and not content.startswith(b"%PDF-"): raise HTTPException(400,"This file is not a valid PDF.")
 if kind=="docx":
  try:
   with ZipFile(BytesIO(content)) as z:
    if "[Content_Types].xml" not in z.namelist(): raise HTTPException(400,"This file is not a valid DOCX document.")
  except BadZipFile: raise HTTPException(400,"This file is not a valid DOCX document.")
 return name,kind
