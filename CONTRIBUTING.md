# Contribuer à edithAI

Travaillez sur une branche dédiée, ne commitez jamais de secrets et gardez les changements tenant-scoped. Avant une proposition, lancez `python -m compileall -q backend`, `pytest -q` et `pnpm exec tsc --noEmit` dans `frontend`. Pour une modification frontend, vérifiez aussi `pnpm build`.

Les nouvelles intégrations distantes doivent être opt-in, documenter les données transférées et avoir un timeout, une validation d’entrée et une stratégie d’erreur explicites.
