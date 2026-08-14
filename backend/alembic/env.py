"""Alembic environment placeholder for the SQL migration."""

from alembic import context


def run_migrations_online() -> None:
    """Leave connection management to the deployment command in v0."""
    raise RuntimeError("Use alembic upgrade with the async deployment recipe in v1; 001_initial.py is SQL-ready.")


if context.is_offline_mode():
    raise RuntimeError("Offline migration generation is not supported for this v0 scaffold.")
run_migrations_online()
