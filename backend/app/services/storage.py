from abc import ABC,abstractmethod
from pathlib import Path
from uuid import uuid4
from app.core.config import settings
class StorageService(ABC):
 @abstractmethod
 def save(self,filename:str,content:bytes)->str: ...
class LocalStorageService(StorageService):
 def __init__(self,root:str|Path|None=None): self.root=Path(root or settings.upload_dir)
 def save(self,filename,content):
  self.root.mkdir(parents=True,exist_ok=True); ref=f"policies/{uuid4()}-{filename}"; target=self.root/ref; target.parent.mkdir(parents=True,exist_ok=True); target.write_bytes(content); return ref
