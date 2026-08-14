"""Provider-neutral LLM adapter contract."""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class LLMResponse:
    """Normalized model response."""

    content: str
    model: str
    latency_ms: int = 0


class BaseModelAdapter(Protocol):
    """Async interface implemented by every supported provider."""

    name: str

    async def complete(self, system_prompt: str, user_prompt: str, model: str) -> LLMResponse:
        """Generate one answer."""
