"""Text chunking with overlap and stable indexes."""

from dataclasses import dataclass


@dataclass(frozen=True)
class TextChunk:
    """A chunk ready for embedding and persistence."""

    content: str
    chunk_index: int
    token_count: int


class ChunkingService:
    """Split text on word boundaries while preserving local context."""

    def __init__(self, chunk_size: int = 180, overlap: int = 30) -> None:
        if chunk_size <= overlap or overlap < 0:
            raise ValueError("chunk_size must be greater than a non-negative overlap")
        self.chunk_size = chunk_size
        self.overlap = overlap

    def chunk(self, text: str) -> list[TextChunk]:
        """Create deterministic word chunks; return an empty list for blank text."""
        words = text.split()
        if not words:
            return []
        stride = self.chunk_size - self.overlap
        result: list[TextChunk] = []
        for index, start in enumerate(range(0, len(words), stride)):
            current = words[start : start + self.chunk_size]
            if not current:
                break
            content = " ".join(current).strip()
            result.append(TextChunk(content, index, len(current)))
            if start + self.chunk_size >= len(words):
                break
        return result
