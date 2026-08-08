from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import app.models
from app.api.routes.health import router as health_router
from app.api.routes.analysis import router as analysis_router
from app.api.routes.policies import router as policies_router
from app.api.routes.verifications import router as verifications_router
from app.core.database import Base,engine
app=FastAPI(title="SentinelAI API",description="Continuous Trust Platform for GRC",version="0.1.0")
app.add_middleware(CORSMiddleware,allow_origins=["http://localhost:3000","http://127.0.0.1:3000"],allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
app.include_router(health_router,prefix="/api",tags=["health"])
app.include_router(policies_router,prefix="/api",tags=["policies"])
app.include_router(analysis_router,prefix="/api",tags=["analysis"])
app.include_router(verifications_router,prefix="/api",tags=["verifications"])
@app.on_event("startup")
def create_database_tables(): Base.metadata.create_all(bind=engine)
@app.get("/")
def root(): return {"message":"SentinelAI API"}
