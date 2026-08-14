# Google et Apple OAuth

Les boutons d'inscription et de connexion appellent Supabase OAuth avec les providers `google` et `apple`.

Dans Supabase Dashboard → Authentication → Providers :

1. activer Google et renseigner le Client ID et le Client Secret Google ;
2. activer Apple et renseigner le Service ID, Team ID, Key ID et la clé privée Apple ;
3. ajouter `http://localhost:3000/auth/callback` dans les Redirect URLs locales ;
4. ajouter l'URL HTTPS de production avec `/auth/callback` dans les Redirect URLs de production ;
5. définir `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans le frontend.

Le navigateur est redirigé vers Google ou Apple. Les mots de passe et les données de carte restent chez les providers respectifs. Le parcours de paiement suit la même logique : Stripe Checkout hébergé, jamais de formulaire carte dans edithAI.

## Compte administrateur EdithAI

Crée l’utilisateur dans Supabase Dashboard → Authentication → Users → Add user, avec l’adresse que tu veux utiliser. Définis ensuite `ADMIN_EMAILS` uniquement dans l’environnement serveur privé, par exemple `ADMIN_EMAILS=administrateur@exemple.eu`. Ne mets jamais cette adresse dans le frontend.

Le rôle administrateur est vérifié côté FastAPI après validation du JWT Supabase. Il donne des crédits illimités dans EdithAI et l’accès au panneau `/admin`, mais aucun accès au PC, au terminal, aux fichiers personnels ou aux secrets système. Le mot de passe doit être défini dans Supabase ; il n’est pas généré ni stocké dans le dépôt.
