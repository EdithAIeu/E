"""OpenAI-compatible adapter for Groq and compatible gateways."""

import time

from app.models.base_adapter import LLMResponse


class OpenAICompatibleAdapter:
    """Call a remote OpenAI-compatible endpoint only when explicitly configured."""

    name = "openai-compatible"

    def __init__(self, api_key: str, base_url: str = "https://api.groq.com/openai/v1") -> None:
        self.api_key = api_key
        self.base_url = base_url

    async def complete(self, system_prompt: str, user_prompt: str, model: str) -> LLMResponse:
        """Generate a response through the compatible chat API."""
        from openai import AsyncOpenAI

        started = time.perf_counter()
        client = AsyncOpenAI(api_key=self.api_key, base_url=self.base_url)
        result = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        )
        content = result.choices[0].message.content or "Je n'ai pas pu produire de réponse."
        return LLMResponse(content, model, int((time.perf_counter() - started) * 1000))
