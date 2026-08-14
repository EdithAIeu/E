# Configuration commerciale edithAI

Le modèle commercial v0 est un essai gratuit de 30 jours, puis une offre mensuelle. Les crédits sont consommés à la frontière d’une interaction agent/RAG et chaque mouvement est écrit dans le ledger.

## Offres

| Offre | Prix mensuel | Crédits mensuels | Positionnement |
|---|---:|---:|---|
| EdithAI Premium | 18,99 € | 200 | 2× Normal |
| EdithAI Extra | 34,99 € | 300 | 3× Normal |
| EdithAI MAX | 79,99 € | 2 000 | 10× Premium |

Le quota Normal de référence est 100 crédits. Les quotas sont configurables dans `Settings` et ne doivent jamais être envoyés par le navigateur comme source de vérité.

## Packs ponctuels par défaut

100 crédits à 4,99 €, 500 crédits à 19,99 €, 1 500 crédits à 49,99 €. Ces prix sont des valeurs de lancement à confirmer avant la mise en production.

## Variables d’environnement

```env
TRIAL_DAYS=30
NORMAL_CREDITS=100
PREMIUM_CREDITS=200
EXTRA_CREDITS=300
MAX_CREDITS=2000
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PREMIUM=
STRIPE_PRICE_EXTRA=
STRIPE_PRICE_MAX=
STRIPE_PRICE_CREDITS_100=
STRIPE_PRICE_CREDITS_500=
STRIPE_PRICE_CREDITS_1500=
```

Sans `STRIPE_SECRET_KEY`, le backend renvoie une URL de démonstration locale. Avec Stripe configuré, le serveur crée une session Checkout hébergée, ajoute les 30 jours d’essai aux abonnements et vérifie la signature du webhook avant d’appliquer le crédit ou le changement de plan.

## Souveraineté IA

Ollama local est prioritaire. Le provider distant Groq reste désactivé par défaut et ne peut être utilisé que si `ALLOW_REMOTE_LLM=true` est défini explicitement par l’opérateur après validation du périmètre de données.
