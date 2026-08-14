"""Vault upload and vectorization service."""

import hashlib
from pathlib import Path

from app.config import Settings
from app.dependencies import TenantContext
from app.engine.chunking_service import ChunkingService
from app.engine.document_processor import DocumentProcessor
from app.engine.privacy_scanner import PrivacyScanner
from app.services.store import MemoryStore


class VaultService:
    """Process documents synchronously for a predictable v0 workflow."""

    allowed_mimes = {
        "text/plain", "text/markdown", "text/csv", "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }

    def __init__(self, store: MemoryStore, settings: Settings) -> None:
        self.store = store
        self.settings = settings
        self.processor = DocumentProcessor()
        self.scanner = PrivacyScanner()
        self.chunker = ChunkingService()

    async def upload(self, context: TenantContext, filename: str, mime_type: str, content: bytes):
        """Persist, scan, extract, chunk and index a document."""
        if mime_type not in self.allowed_mimes and Path(filename).suffix.lower() not in {".txt", ".md", ".csv", ".pdf", ".docx"}:
            raise ValueError("unsupported file type")
        max_size = self.settings.max_upload_size_mb * 1024 * 1024
        if len(content) > max_size:
            raise ValueError(f"file exceeds the {self.settings.max_upload_size_mb} MB limit")
        digest = hashlib.sha256(content).hexdigest()
        storage_dir = Path(self.settings.data_dir) / str(context.organization_id)
        storage_dir.mkdir(parents=True, exist_ok=True)
        storage_path = storage_dir / f"{digest}_{Path(filename).name}"
        storage_path.write_bytes(content)
        document = self.store.create_document(
            context,
            filename=storage_path.name,
            original_filename=filename,
            mime_type=mime_type,
            file_size_bytes=len(content),
            storage_path=str(storage_path),
        )
        document.status = "processing"
        text, metadata = self.processor.extract(filename, content)
        scan = self.scanner.scan(text)
        document.privacy_scan_result = {
            "contains_pii": scan.contains_pii,
            "pii_types_found": scan.pii_types_found,
            "findings_count": len(scan.findings),
        }
        document.contains_pii = scan.contains_pii
        document.pii_types_found = scan.pii_types_found
        document.sensitivity_level = scan.sensitivity_level
        chunks = self.chunker.chunk(text)
        self.store.vector_store.add_document_chunks(
            context.organization_id,
            document.id,
            [(chunk.content, chunk.chunk_index) for chunk in chunks],
        )
        document.status = "vectorized"
        document.is_vectorized = True
        document.total_chunks = len(chunks)
        self.store._persist()
        return document
