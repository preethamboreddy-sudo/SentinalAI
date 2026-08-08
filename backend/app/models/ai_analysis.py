import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import DateTime, Enum, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
if TYPE_CHECKING: from app.models.policy import Policy
class AIAnalysisStatus(str, enum.Enum): PENDING="PENDING"; PROCESSING="PROCESSING"; COMPLETED="COMPLETED"; FAILED="FAILED"
class AIAnalysis(Base):
 __tablename__="ai_analyses"
 id: Mapped[str]=mapped_column(String(36),primary_key=True,default=lambda:str(uuid.uuid4()))
 policy_id: Mapped[str]=mapped_column(ForeignKey("policies.id",ondelete="CASCADE"),index=True,nullable=False)
 status: Mapped[AIAnalysisStatus]=mapped_column(Enum(AIAnalysisStatus),default=AIAnalysisStatus.PENDING,nullable=False)
 model: Mapped[str|None]=mapped_column(String(255))
 analysis_version: Mapped[str|None]=mapped_column(String(100))
 started_at: Mapped[datetime|None]=mapped_column(DateTime(timezone=True))
 completed_at: Mapped[datetime|None]=mapped_column(DateTime(timezone=True))
 error_message: Mapped[str|None]=mapped_column(Text)
 created_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),server_default=func.now(),nullable=False)
 updated_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),server_default=func.now(),onupdate=func.now(),nullable=False)
 policy: Mapped["Policy"]=relationship(back_populates="ai_analyses")
