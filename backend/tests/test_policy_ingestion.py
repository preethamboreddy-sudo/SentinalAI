from io import BytesIO

import pytest
from docx import Document
from fastapi import HTTPException, UploadFile
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from starlette.datastructures import Headers

import app.models
from app.api.routes.policies import content as get_policy_content
from app.core.database import Base
from app.main import app
from app.models.policy import PolicyStatus
from app.services.document_extraction import DocumentExtractionError, DocumentExtractionService
from app.services.policy_service import PolicyService
from app.services.policy_validation import validate_upload


class MemoryStorage:
    def __init__(self):
        self.files = {}

    def save(self, filename, content):
        reference = f"test/{filename}"
        self.files[reference] = content
        return reference


@pytest.fixture
def db():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    yield session
    session.close()


def upload(filename, content, content_type="text/plain"):
    return UploadFile(filename=filename, file=BytesIO(content), headers=Headers({"content-type": content_type}))


def test_pdf_extraction_preserves_page_marker(monkeypatch):
    class Page:
        def extract_text(self): return "Security policy"
    class Reader:
        pages = [Page()]
    monkeypatch.setattr("app.services.document_extraction.PdfReader", lambda _: Reader())
    assert "Security policy" in DocumentExtractionService().extract(b"%PDF-test", "pdf")


def test_docx_extraction():
    document = Document()
    document.add_paragraph("Access must be reviewed.")
    content = BytesIO()
    document.save(content)
    assert DocumentExtractionService().extract(content.getvalue(), "docx") == "Access must be reviewed."


def test_txt_extraction():
    assert DocumentExtractionService().extract(b"Retention policy", "txt") == "Retention policy"


def test_unsupported_file_rejected():
    with pytest.raises(HTTPException, match="Unsupported file type"):
        validate_upload(upload("policy.csv", b"a,b"), b"a,b")


def test_empty_file_rejected():
    with pytest.raises(HTTPException, match="empty"):
        validate_upload(upload("policy.txt", b""), b"")


def test_policy_creation_ready_listing_and_content(db):
    service = PolicyService(MemoryStorage(), DocumentExtractionService())
    policy = service.create(db, filename="security.txt", file_type="txt", content=b"Use MFA.")
    assert policy.file_type == "txt"
    assert policy.status == PolicyStatus.READY
    assert service.list(db)[0].id == policy.id
    assert get_policy_content(policy.id, db).extracted_text == "Use MFA."


def test_policy_is_failed_when_extraction_fails(db):
    class FailingExtractor:
        def extract(self, *_): raise DocumentExtractionError("Unreadable document")
    policy = PolicyService(MemoryStorage(), FailingExtractor()).create(
        db, filename="bad.txt", file_type="txt", content=b"not used"
    )
    assert policy.status == PolicyStatus.FAILED
    assert policy.processing_error == "Unreadable document"


def test_policy_routes_are_registered():
    paths = {route.path for route in app.routes}
    assert {"/api/policies", "/api/policies/{policy_id}", "/api/policies/{policy_id}/content"} <= paths
