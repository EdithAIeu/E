# Prompt de passation à coller dans Gemini

Tu reprends l'implémentation réelle du projet `edithAI`. Je veux du code écrit directement dans le workspace, pas une dissertation, pas du pseudo-code et pas une liste de fichiers à créer.

## Workspace

Projet :

`C:\Users\fcsam\Documents\Codex\2026-08-13\f\outputs\edithai`

Brief fonctionnel complet :

`C:\Users\fcsam\.codex\attachments\88aa279e-0949-4211-b5c2-d9710d6fff9e\pasted-text.txt`

Lis le brief entièrement. Il reste la source de vérité pour le schéma SQL, les routes, les variables d'environnement, le compose et les critères d'acceptation. Inspecte d'abord les fichiers existants et conserve ce qui est correct.

## État actuel à reprendre

Un backend FastAPI est déjà présent dans `backend/` avec : configuration Pydantic, routes Vault/agents/chat/health, scanner PII, extraction PDF/DOCX/TXT, chunking, embeddings locaux 1536 dimensions, vector store mémoire, RAG, raisonnement hybride, adapters Ollama/OpenAI-compatible, store mémoire, migration Alembic et tests unitaires.

Il manque encore le frontend complet et les fichiers `infra/Dockerfile.frontend` et `infra/Dockerfile.backend`. Le code existant doit aussi être relu et corrigé :

- le routeur LLM ne doit pas sélectionner Ollama si le serveur n'est pas réellement disponible ; Ollama local doit être prioritaire quand il répond, Groq seulement avec clé, sinon fallback déterministe explicite ;
- les réponses des routes de listes doivent respecter exactement le contrat du brief et renvoyer des tableaux JSON simples ;
- les schémas Pydantic utilisant des dataclasses SQL doivent activer `from_attributes=True` ou faire un mapping explicite ;
- `alembic/env.py` doit permettre une vraie migration `alembic upgrade head`, pas lever une exception volontaire ;
- la persistance `STORE_MODE=database` doit réellement utiliser les tables SQL, pas seulement initialiser un engine puis continuer en mémoire ;
- le mode mémoire peut rester disponible pour les tests et la démo locale ;
- ajoute des tests API de bout en bout avec `httpx` pour upload → vectorisation → création agent → chat → sources citées ;
- le backend ne doit pas exposer de PII dans les logs ni accepter un tenant arbitraire en production.

## Produit à livrer

Construis le walking skeleton v0 d'une plateforme de workforce numérique souveraine :

- upload privé de PDF, DOCX et TXT dans le Vault ;
- privacy scanner local détectant au minimum email, téléphone et IBAN ;
- extraction, chunking, embedding et recherche vectorielle ;
- un agent générique relié à un ou plusieurs documents ;
- pipeline déterministe `retrieval → check outils → appel LLM → formatage` ;
- réponse contenant `content`, `sources_used` et `reasoning_trace` ;
- multi-tenant avec isolation RLS ;
- interface web claire et compréhensible dans l'esprit produit de Firecrawl, sans copier son branding.

## Contrat API immuable

```text
POST   /api/v1/vault/documents          multipart upload -> DocumentOut
GET    /api/v1/vault/documents          -> DocumentOut[]
GET    /api/v1/vault/documents/{id}     -> DocumentOut

POST   /api/v1/agents                   -> AgentOut
GET    /api/v1/agents                   -> AgentOut[]
GET    /api/v1/agents/{id}              -> AgentOut

POST   /api/v1/chat/{agent_id}/messages -> MessageOut
GET    /api/v1/chat/{agent_id}/conversations -> ConversationOut[]
GET    /api/v1/chat/conversations/{id}/messages -> MessageOut[]

GET    /api/v1/health                   -> {status, db, redis, llm_backend}
```

`MessageOut` doit exposer :

```json
{
  "content": "...",
  "sources_used": [{"document_id": "uuid", "chunk_id": "uuid", "excerpt": "..."}],
  "reasoning_trace": [
    {"step": "retrieval", "detail": "..."},
    {"step": "tools_check", "detail": "..."},
    {"step": "llm_call", "detail": "..."},
    {"step": "formatting", "detail": "..."}
  ]
}
```

Chaque route doit avoir des modèles Pydantic d'entrée et de sortie explicites. Aucun `dict` non typé comme contrat public.

## Frontend obligatoire

Crée `frontend/` en Next.js 15 App Router, TypeScript strict et Tailwind.

Pages :

- accueil ou redirection vers `/tableau-de-bord` ;
- `/connexion` et `/inscription` ;
- `/tableau-de-bord` avec métriques documents, agents, interactions et activité récente ;
- `/coffre-fort` avec dropzone, formats acceptés, scan PII, niveau de sensibilité, statut et chunks ;
- `/agents` avec cartes d'agents et création ;
- `/agents/[agentId]` avec chat, sources citées et trace de raisonnement repliable.

Design : sidebar sombre compacte, surfaces claires, bordures fines, accent vert/émeraude ou bleu électrique, typographie nette, responsive, lisible en cinq secondes. Interface en français. Accessibilité correcte : labels, clavier, focus visible, contraste, loading/empty/error/success states. Pas de pages marketing hors scope.

Supabase SSR doit être branché avec les variables prévues. En développement sans clés, affiche un mode démo clairement identifié. En production sans Supabase configuré, ne simule pas une authentification sûre.

## Règles techniques non négociables

- Python 3.12+, type hints et docstrings Google-style ;
- TypeScript strict, zéro `any` non justifié ;
- zéro secret en dur ;
- zéro `TODO` livré ;
- limite d'upload, MIME vérifié, nom de fichier sanitisé, stockage hors dossier public ;
- PII scannée localement par défaut, sans envoi externe ;
- SQLAlchemy async et migration Alembic réellement exécutable ;
- `metadata` SQLAlchemy doit être remappé en Python (`metadata_json = mapped_column("metadata", ...)`) ;
- `get_settings()` ne doit pas utiliser `@lru_cache` avec un objet Settings en paramètre ;
- créer `CREATE EXTENSION vector`, pas `pgvector` ;
- ne jamais désactiver RLS ;
- en Supabase, utiliser les claims JWT ; en PostgreSQL local, utiliser un contexte de session `SET LOCAL app.organization_id` ou équivalent documenté ;
- les headers de tenant ne sont qu'un fallback développement, jamais une source d'autorité en production.

## Hors scope

Ne pas implémenter marketplace, blog, hub documentaire, pages légales, Slack, WhatsApp, Teams, Stripe, facturation, orchestration multi-agents, Celery/workers, 2FA, export RGPD, équipes, S3 ou SMTP. Signale une dépendance indispensable au lieu de l'ajouter silencieusement.

## Vérifications obligatoires

Depuis le dossier projet :

```bash
docker compose config
docker compose build
docker compose up -d
curl http://localhost:8000/api/v1/health

cd backend
python -m pytest -q

cd ../frontend
npm install
npm run typecheck
npm run build
```

Ensuite réalise le scénario suivant :

1. uploader un TXT avec un faux email et téléphone ;
2. vérifier `contains_pii=true`, `pii_types_found` non vide, `status=vectorized`, `total_chunks > 0` ;
3. créer un agent connecté au document ;
4. poser une question sur une phrase du document ;
5. vérifier que `sources_used` contient le bon `document_id` et un vrai `chunk_id` ;
6. vérifier les quatre étapes de `reasoning_trace` ;
7. tester deux organisations et prouver que chacune ne lit pas les documents, agents, chunks, conversations ou messages de l'autre.

Si une dépendance n'est pas disponible, ne prétends pas que le test est passé : exécute les validations statiques possibles et donne l'erreur exacte.

## Réponse finale attendue

À la fin, donne :

1. les fichiers créés ou modifiés ;
2. les commandes réellement exécutées avec leur résultat ;
3. les hypothèses prises ;
4. les écarts volontaires au brief et leur raison ;
5. ce qui resterait à durcir avant une mise en production demain matin.

Travaille dans les fichiers. Ne me renvoie pas uniquement une réponse théorique.
