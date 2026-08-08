import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import DateTime, Enum, Float, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from app.models.control import RiskSeverity
if TYPE_CHECKING: from app.models.control import Control
class RiskStatus(str, enum.Enum): OPEN="OPEN"; MITIGATED="MITIGATED"; ACCEPTED="ACCEPTED"; CLOSED="CLOSED"
class Risk(Base):
 __tablename__="risks"
 id: Mapped[str]=mapped_column(String(36),primary_key=True,default=lambda:str(uuid.uuid4()))
 control_id: Mapped[str]=mapped_column(ForeignKey("controls.id",ondelete="CASCADE"),index=True,nullable=False)
 title: Mapped[str]=mapped_column(String(255),nullable=False)
 description: Mapped[str|None]=mapped_column(Text)
 severity: Mapped[RiskSeverity]=mapped_column(Enum(RiskSeverity),default=RiskSeverity.UNKNOWN,nullable=False)
 likelihood: Mapped[float|None]=mapped_column(Float)
 impact: Mapped[float|None]=mapped_column(Float)
 priority: Mapped[float|None]=mapped_column(Float)
 status: Mapped[RiskStatus]=mapped_column(Enum(RiskStatus),default=RiskStatus.OPEN,nullable=False)
 created_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),server_default=func.now(),nullable=False)
 updated_at: Mapped[datetime]=mapped_column(DateTime(timezone=True),server_default=func.now(),onupdate=func.now(),nullable=False)
 control: Mapped["Control"]=relationship(back_populates="risks")
