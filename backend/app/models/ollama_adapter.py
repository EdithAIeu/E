"""Ollama OpenAI-compatible adapter."""

import time

from app.models.base_adapter import LLMResponse


class OllamaAdapter:
    """Call an Ollama chat endpoint through the OpenAI-compatible client."""

    name = "ollama"

    def __init__(self, base_url: str) -> None:
        self.base_url = base_url.rstrip("/") + "/v1"

    async def complete(self, system_prompt: str, user_prompt: str, model: str) -> LLMResponse:
        """Generate a response from Ollama."""
        from openai import AsyncOpenAI

        started = time.perf_counter()
        client = AsyncOpenAI(base_url=self.base_url, api_key="ollama-local")
        result = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        )
        content = result.choices[0].message.content or "Je n'ai pas pu produire de réponse."
        return LLMResponse(content, model, int((time.perf_counter() - started) * 1000))
