"""Private document extraction for PDF, DOCX and TXT uploads."""

from pathlib import Path


class DocumentProcessor:
    """Extract plain text while keeping the source file in the local Vault."""

    def extract(self, filename: str, content: bytes) -> tuple[str, dict[str, str | int]]:
        """Extract supported formats; reject unknown formats explicitly."""
        suffix = Path(filename).suffix.lower()
        if suffix in {".txt", ".md", ".csv"}:
            return content.decode("utf-8", errors="replace"), {"format": suffix[1:]}
        if suffix == ".pdf":
            from io import BytesIO

            from pypdf import PdfReader

            reader = PdfReader(BytesIO(content))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
            return text, {"format": "pdf", "page_count": len(reader.pages)}
        if suffix == ".docx":
            from io import BytesIO

            from docx import Document

            document = Document(BytesIO(content))
            text = "\n".join(paragraph.text for paragraph in document.paragraphs)
            return text, {"format": "docx"}
        raise ValueError("unsupported file type; accepted formats are PDF, DOCX and TXT")
