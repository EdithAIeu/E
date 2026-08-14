# EdithAI — passage en production

Le dépôt contient un mode démonstration local pour que l’interface reste utilisable sans services externes. Avant d’accepter de vrais comptes ou paiements, il faut passer cette checklist.

## Authentification

- Créer un projet Supabase dans une région européenne adaptée au contrat.
- Activer l’email et les providers Google et Apple.
- Renseigner l’URL de callback `/auth/callback` dans Supabase et chez les providers.
- Ajouter uniquement `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` au frontend.
- Garder le JWT secret, la service role key et les secrets OAuth côté serveur.
- Désactiver `ALLOW_DEV_AUTH` et utiliser `ENVIRONMENT=production`.

## Stripe

- Créer les prix récurrents Premium 18,99 €, Extra 34,99 € et MAX 79,99 €.
- Créer les prix ponctuels des packs de crédits.
- Configurer l’essai de 30 jours uniquement sur Premium ; Extra et MAX restent sans essai.
- Ajouter les `STRIPE_PRICE_*` dans l’environnement backend et utiliser les clés `sk_test_*` en recette.
- Déclarer `/api/v1/billing/webhooks/stripe` et renseigner `STRIPE_WEBHOOK_SECRET`.
- Vérifier la signature du webhook, l’idempotence et le ledger avant d’activer les ventes.

## Données et sécurité

- Utiliser PostgreSQL avec migrations et RLS activée sur chaque table tenant.
- Remplacer le stockage mémoire par `STORE_MODE=database`.
- Définir une vraie clé `ENCRYPTION_KEY`, la stocker dans un secret manager et planifier sa rotation.
- Définir les durées de conservation, les sauvegardes, la restauration testée et la procédure d’incident.
- Compléter les mentions légales, le responsable du traitement, les sous-traitants, les régions et les contacts.
- Vérifier le site en HTTPS avant toute collecte de données ou paiement réel.
