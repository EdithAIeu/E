# Sécurité edithAI

## Règles de déploiement

- Ne jamais commiter `.env`, une clé Supabase service role, un secret JWT, une clé Stripe ou une clé de modèle.
- En production, utiliser `ENVIRONMENT=production`, `ALLOW_DEV_AUTH=false` et une vraie `SUPABASE_JWT_SECRET`.
- Les headers `x-organization-id` et `x-user-id` ne sont acceptés que lorsque `ALLOW_DEV_AUTH=true` et `ENVIRONMENT=local|development`.
- Les données privées sont envoyées à Ollama local par défaut. `ALLOW_REMOTE_LLM=false` doit rester la valeur de production souveraine ; Groq ne s’active qu’après décision explicite de l’opérateur.
- Les cartes bancaires passent par Stripe Checkout hébergé. Le serveur vérifie les Price IDs et la signature des webhooks ; le navigateur ne décide jamais du montant.

## Protections présentes

Le frontend ajoute CSP, HSTS en production, `frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` et `Cache-Control: no-store`. Le backend ajoute les protections HTTP correspondantes.

L’authentification Supabase vérifie le Bearer JWT et l’audience `authenticated`. Les routes métier récupèrent le tenant depuis les claims vérifiés. La migration PostgreSQL active la RLS sur les tables tenant-scoped ; l’événement Stripe est idempotent dans PostgreSQL via `processed_webhook_events` lorsque le store database est activé.

L’explorateur web refuse les URLs avec identifiants, résout le DNS avant la requête, bloque localhost et les IP privées/réservées, ne suit pas les redirections et limite les réponses à 2 Mo. Il n’exécute pas le JavaScript des sites distants.

## Cookies et données

EdithAI utilise uniquement un stockage local pour mémoriser le choix du bandeau. Les cookies d’authentification sont ceux nécessaires à la session Supabase. Aucun cookie publicitaire, de revente ou de suivi tiers n’est activé. Le consentement n’est jamais une autorisation générale de vendre ou d’exfiltrer des documents.

## Signaler une vulnérabilité

Ne publiez jamais un secret ou un exploit dans une issue publique. Envoyez un rapport privé à l’équipe de sécurité du projet avec la version, le chemin concerné, les étapes de reproduction et l’impact observé.
