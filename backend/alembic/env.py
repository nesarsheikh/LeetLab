from alembic import context
from sqlalchemy import engine_from_config, pool

from app.core.config import settings
from app.core.database import Base

# Import all models so Alembic can detect their tables
from app.models.user import User, UserRole
from app.models.problem import Problem, Difficulty
from app.models.submission import Submission
from app.models.test_case_result import TestCaseResult
from app.models.problem_solved import ProblemSolved
from app.models.playlist import Playlist
from app.models.problem_in_playlist import ProblemInPlaylist
from app.models.discussion import Discussion
from app.models.notification import Notification

config = context.config

target_metadata = Base.metadata


def run_migrations_offline():
    url = settings.DATABASE_URL

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    connectable = engine_from_config(
        {"sqlalchemy.url": settings.DATABASE_URL},
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
