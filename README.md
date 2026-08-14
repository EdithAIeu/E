# edithAI v0

edithAI est un walking skeleton de plateforme d'agents IA souverains : un Vault pour les documents privés, un scanner PII, un pipeline RAG inspectable, un agent générique et une interface de chat.

## Démarrage rapide

```bash
cp .env.example .env
docker compose up --build
```

- Interface : http://localhost:3000
- API : http://localhost:8000
- Documentation API : http://localhost:8000/docs
- Health : http://localhost:8000/api/v1/health

Le backend démarre en mode `memory` par défaut pour rendre le parcours local immédiat. Le compose fournit PostgreSQL + pgvector et Redis ; passer `STORE_MODE=database` active la session SQLAlchemy et la migration Alembic. Le contrat RLS est livré dans la migration SQL, avec un contexte `app.user_id` compatible avec PostgreSQL nu et Supabase.

## Tests backend

```bash
cd backend
python -m pytest
```

Les tests unitaires couvrent le scanner PII, le chunking/RAG, la trace de raisonnement hybride et l'isolation multi-tenant du store mémoire.

## Arborescence

- `backend/app/engine` : extraction, chunking, embeddings, privacy scanner, vector store et RAG.
- `backend/app/models` : adapters LLM OpenAI-compatible, Ollama et routeur.
- `backend/app/api/v1` : routes du contrat v0.
- `backend/alembic/versions/001_initial.py` : schéma complet et politiques RLS.
- `frontend/src/app/(platform)` : dashboard, Vault, agents et chat.

## Parcours produit

`/tableau-de-bord` ouvre le workspace, `/coffre-fort` traite les documents et le scanner PII, `/agents` gère les agents RAG, `/assistant` fournit une console EdithAI, `/explorer` propose Scrape et Map sécurisés pour les pages publiques, et `/facturation` expose Premium, Extra, MAX et les packs ponctuels.

## Sécurité et confidentialité

L’authentification de production repose sur Supabase JWT. Le bypass par headers n’est disponible qu’avec `ENVIRONMENT=local|development` et `ALLOW_DEV_AUTH=true`. Les paiements passent par Stripe Checkout hébergé. Les cookies optionnels ne sont pas activés par défaut et EdithAI ne vend pas les données des utilisateurs. Consultez [SECURITY.md](SECURITY.md) avant tout déploiement.

Les offres commerciales sont documentées dans [BILLING_CONFIG.md](BILLING_CONFIG.md), la configuration Google/Apple dans [AUTH_SETUP.md](AUTH_SETUP.md) et la mission de finalisation Gemini dans [GEMINI_TASK.md](GEMINI_TASK.md).

## Choix v0

Le moteur d'embeddings par défaut est un hash vectoriel local de dimension 1536. Il est reproductible, sans téléchargement de modèle et compatible avec la colonne pgvector du contrat. En production, il faut le remplacer par un embedding model versionné — le point d'injection est `EmbeddingService`.

Le provider LLM sélectionne Ollama si `OLLAMA_BASE_URL` est configuré, Groq/OpenAI-compatible si une clé est disponible, puis un adapter déterministe hors-ligne. Ce dernier garantit que le walking skeleton reste démontrable et testable.
