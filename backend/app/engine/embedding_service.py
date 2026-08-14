"""Local deterministic embeddings for a model-agnostic v0."""

import hashlib
import math


class EmbeddingService:
    """Generate reproducible 1536-dimensional vectors without network access."""

    dimension = 1536

    def embed(self, text: str) -> list[float]:
        """Hash tokens into a normalized signed vector."""
        vector = [0.0] * self.dimension
        tokens = text.lower().split() or [""]
        for token in tokens:
            digest = hashlib.blake2b(token.encode("utf-8"), digest_size=16).digest()
            index = int.from_bytes(digest[:4], "big") % self.dimension
            sign = 1.0 if digest[4] % 2 else -1.0
            vector[index] += sign
        norm = math.sqrt(sum(value * value for value in vector)) or 1.0
        return [value / norm for value in vector]

    def cosine(self, left: list[float], right: list[float]) -> float:
        """Compute cosine similarity for equal-size vectors."""
        if len(left) != len(right):
            raise ValueError("vectors must have the same dimension")
        return sum(a * b for a, b in zip(left, right, strict=True))
