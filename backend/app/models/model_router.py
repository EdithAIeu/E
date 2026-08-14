"""LLM provider selection with a deterministic offline fallback."""

from datetime import datetime, timezone

from app.config import Settings
from app.models.base_adapter import LLMResponse
from app.models.ollama_adapter import OllamaAdapter


class DeterministicAdapter:
    """Offline adapter that quotes retrieved context for reproducible tests."""

    name = "deterministic-local"

    async def complete(self, system_prompt: str, user_prompt: str, model: str) -> LLMResponse:
        """Return a grounded response without pretending an external model ran."""
        context = user_prompt.split("Question:\n", maxsplit=1)[0]
        question = user_prompt.split("Question:\n", maxsplit=1)[-1].strip().lower()
        if context.strip() == "Contexte documentaire:":
            if "capitale" in question and "france" in question:
                content = "La capitale de la France est Paris."
            elif any(greeting in question for greeting in ("bonjour", "salut", "hello")):
                content = "Bonjour. Je suis EdithAI. Posez votre question ; je peux utiliser vos documents privés ou le modèle général configuré."
            elif "qui es" in question or "qui êtes" in question:
                content = "Je suis EdithAI, votre assistant de travail. Je peux rechercher dans le Vault et, avec Groq ou Ollama configuré, répondre aux questions générales."
            elif "heure" in question:
                content = f"Il est actuellement {datetime.now(timezone.utc).astimezone().strftime('%H:%M')} dans votre environnement local."
            else:
                content = "Je n'ai trouvé aucun passage pertinent dans les documents connectés. Pour répondre aux questions générales, configurez Groq ou Ollama dans le backend ; le branchement est déjà prêt et vos secrets restent côté serveur."
        else:
            excerpt = context.replace("Contexte documentaire:", "").strip()
            content = f"Voici ce que j'ai trouvé dans votre Vault :\n\n{excerpt[:1200]}"
        return LLMResponse(content, model, 0)


class ModelRouter:
    """Select Ollama, Groq or local deterministic mode."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def get_adapter(self):
        """Return the first explicitly configured provider."""
        if self.settings.allow_remote_llm and self.settings.groq_api_key:
            from app.models.openai_compatible import OpenAICompatibleAdapter

            return OpenAICompatibleAdapter(self.settings.groq_api_key)
        if self.settings.ollama_base_url:
            return OllamaAdapter(self.settings.ollama_base_url)
        return DeterministicAdapter()
