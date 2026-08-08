from io import BytesIO
from zipfile import BadZipFile
from docx import Document
from pypdf import PdfReader
class DocumentExtractionError(Exception): pass
class DocumentExtractionService:
 def extract(self,content,file_type):
  try:
   if file_type=="pdf": text="\n\n".join(f"[Page {n}]\n{p.extract_text().strip()}" for n,p in enumerate(PdfReader(BytesIO(content)).pages,1) if (p.extract_text() or "").strip())
   elif file_type=="docx": text="\n\n".join(p.text.strip() for p in Document(BytesIO(content)).paragraphs if p.text.strip())
   elif file_type=="txt": text=content.decode("utf-8-sig")
   else: raise DocumentExtractionError("Unsupported document type.")
  except (BadZipFile,UnicodeDecodeError,OSError,ValueError) as exc: raise DocumentExtractionError("The document could not be read.") from exc
  if not text.strip(): raise DocumentExtractionError("No readable text could be extracted from this document.")
  return text.strip()
