import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
if TYPE_CHECKING: from app.models.control import Control
class EvidenceType(str, enum.Enum): DOCUMENT="DOCUMENT"; CONFIGURATION="CONFIGURATION"; LOG="LOG"; RECORD="RECORD"; SCREENSHOT="SCREENSHOT"; ATTESTATION="ATTESTATION"; UNKNOWN="UNKNOWN"
class EvidenceSource(str, enum.Enum): SYSTEM="SYSTEM"; HUMAN="HUMAN"; VENDOR="VENDOR"; PROCESS="PROCESS"; DOCUMENT="DOCUMENT"; UNKNOWN="UNKNOWN"
class EvidenceRequirementStatus(str, enum.Enum): REQUIRED="REQUIRED"; PENDING="PENDING"; AVAILABLE="AVAILABLE"; REVIEWED="REVIEWED"; REJECTED="REJECTED"
class EvidenceRequirement(Base):
 __tablename__="evidence_requirements"
 id: Mapped[str]=mapped_column(String(36),primary_key=True,default=lambda:str(uuid.uuid4()))
 control_id: Mapped[str]=mapped_column(ForeignKey("controls.id",ondelete="CASCADE"),index=True,nullable=False)
 title: Mapped[str]=mapped_column(String(255),nullable=False)
 description: Mapped[str|None]=mapped_column(Text)
 evidence_type: Mapped[EvidenceType]=mapped_column(Enum(EvidenceType),default=EvidenceType.UNKNOWN,nullable=False)
 source: Mapped[EvidenceSource]=mapped_column(Enum(EvidenceSource),default=EvidenceSource.UNKNOWN,nullable=False)
 frequency: Mapped[str|None]=mapped_column(String(100))
 required: Mapped[bool]=mapped_column(Boolean,default=True,nullable=False)
 status: Mapped[EvidenceRequirementStatus]=mapped_column(Enum(EvidenceRequirementStatus),default=EvidenceRequirementStatus.REQUIRED,nullable=False)
 created_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),server_default=func.now(),nullable=False)
 updated_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),server_default=func.now(),onupdate=func.now(),nullable=False)
 control: Mapped["Control"]=relationship(back_populates="evidence_requirements")
