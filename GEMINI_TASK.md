# Mission Gemini — finaliser edithAI

Tu travailles dans le dépôt `outputs/edithai`. Le squelette fonctionnel existe déjà : FastAPI, Next.js, Vault documentaire, agents RAG, ledger de crédits, page facturation, OAuth Supabase et interface sombre inspirée de l’ergonomie des outils de scraping.

## Objectif

Rendre le produit réellement déployable sans réécrire l’architecture ni remplacer la marque EdithAI.

## À terminer, dans cet ordre

1. Vérifier le frontend avec `pnpm exec tsc --noEmit` puis `pnpm build`.
2. Vérifier le backend avec `python -m compileall -q backend` et `pytest -q`.
3. Relier Supabase Auth côté backend : valider le JWT, récupérer `organization_id` et `user_id` dans les claims, puis conserver les headers de développement uniquement en local.
4. Passer le ledger de crédits en PostgreSQL avec une contrainte d’idempotence sur les événements Stripe. Les formules métier sont déjà définies : Premium 18,99 €/mois et 200 crédits, Extra 34,99 €/mois et 300 crédits, MAX 79,99 €/mois et 2 000 crédits, avec 30 jours d’essai.
5. Finaliser le webhook Stripe : `checkout.session.completed`, `invoice.paid`, `customer.subscription.deleted`, remboursements et achat de packs. Ne jamais faire confiance au prix envoyé par le navigateur ; utiliser uniquement les Price IDs du serveur.
6. Configurer deux modèles réels derrière `ModelRouter` : Ollama local en priorité, Groq en option. Garder le fallback de démonstration uniquement quand aucun provider n’est configuré.
7. Ajouter les tests d’intégration pour : isolation tenant, solde insuffisant, double webhook, achat de pack, changement de plan, essai de 30 jours, citation RAG et détection PII.
8. Configurer Google et Apple dans Supabase Auth et tester `/auth/callback`. Les boutons frontend existent déjà mais doivent afficher une erreur lisible si les variables d’environnement manquent.
9. Vérifier le bandeau cookies, `/confidentialite`, le responsive mobile et les états loading/error/empty.

## Contraintes non négociables

- Ne copie pas le code source, les textes propriétaires, le logo ou les assets de Firecrawl. Reproduis uniquement des patterns UX génériques : sidebar, cartes d’endpoint, activité, usage et console sombre.
- Aucun secret dans Git, aucun numéro de carte traité par l’application. Le paiement doit passer par Stripe Checkout hébergé et ses webhooks signés.
- Pas de pseudo-code ni de `TODO` présenté comme une fonctionnalité terminée.
- Chaque modification doit être vérifiée par un test ou une commande de build.
- Toute route et toute requête de données doit rester limitée au workspace authentifié.

## Variables à documenter

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PREMIUM`, `STRIPE_PRICE_EXTRA`, `STRIPE_PRICE_MAX`, `STRIPE_PRICE_CREDITS_100`, `STRIPE_PRICE_CREDITS_500`, `STRIPE_PRICE_CREDITS_1500`, `OLLAMA_BASE_URL`, `GROQ_API_KEY`.

## Livraison attendue

Un rapport court listant les fichiers changés, les commandes de vérification, les variables manquantes et les points qui nécessitent une vraie infrastructure externe. Si une intégration ne peut pas être testée sans credentials, implémente l’adaptateur et indique exactement le test manuel restant.
