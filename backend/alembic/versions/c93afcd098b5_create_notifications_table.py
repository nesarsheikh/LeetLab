"""create notifications table

Revision ID: c93afcd098b5
Revises: 2ca561e6914e
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

revision: str = "c93afcd098b5"
down_revision: Union[str, Sequence[str], None] = "2ca561e6914e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create notifications only if it does not already exist.
    # TiDB partially executed this migration before the previous failure.
    connection = op.get_bind()
    inspector = sa.inspect(connection)

    if "notifications" not in inspector.get_table_names():
        op.create_table(
            "notifications",
            sa.Column("id", sa.String(length=36), nullable=False),
            sa.Column("title", sa.String(length=150), nullable=False),
            sa.Column("message", sa.Text(), nullable=False),
            sa.Column("type", sa.String(length=30), nullable=False),
            sa.Column("is_read", sa.Boolean(), nullable=False),
            sa.Column("user_id", sa.String(length=36), nullable=False),
            sa.Column(
                "created_at",
                sa.DateTime(),
                server_default=sa.text("CURRENT_TIMESTAMP"),
                nullable=False,
            ),
            sa.ForeignKeyConstraint(
                ["user_id"],
                ["users.id"],
                ondelete="CASCADE",
            ),
            sa.PrimaryKeyConstraint("id"),
        )

    # Check whether playlist columns need updating.
    inspector = sa.inspect(connection)
    columns = {column["name"]: column for column in inspector.get_columns("playlists")}

    if columns["name"]["type"].length != 100:
        op.alter_column(
            "playlists",
            "name",
            existing_type=mysql.VARCHAR(length=255),
            type_=sa.String(length=100),
            existing_nullable=False,
        )

    if columns["description"]["type"].length != 500:
        op.alter_column(
            "playlists",
            "description",
            existing_type=mysql.TEXT(),
            type_=sa.String(length=500),
            existing_nullable=True,
        )

    # TiDB's actual foreign key name is fk_1.
    # Drop it only if it exists, then recreate it without ON UPDATE CASCADE.
    inspector = sa.inspect(connection)
    foreign_keys = inspector.get_foreign_keys("playlists")

    fk_exists = any(fk.get("name") == "fk_1" for fk in foreign_keys)

    if fk_exists:
        op.drop_constraint("fk_1", "playlists", type_="foreignkey")

    inspector = sa.inspect(connection)
    foreign_keys = inspector.get_foreign_keys("playlists")

    if not any(
        fk.get("constrained_columns") == ["user_id"]
        and fk.get("referred_table") == "users"
        for fk in foreign_keys
    ):
        op.create_foreign_key(
            "fk_playlists_user_id_users",
            "playlists",
            "users",
            ["user_id"],
            ["id"],
            ondelete="CASCADE",
        )


def downgrade() -> None:
    op.drop_constraint(
        "fk_playlists_user_id_users",
        "playlists",
        type_="foreignkey",
    )

    op.create_foreign_key(
        "fk_1",
        "playlists",
        "users",
        ["user_id"],
        ["id"],
        onupdate="CASCADE",
        ondelete="CASCADE",
    )

    op.alter_column(
        "playlists",
        "description",
        existing_type=sa.String(length=500),
        type_=mysql.TEXT(),
        existing_nullable=True,
    )

    op.alter_column(
        "playlists",
        "name",
        existing_type=sa.String(length=100),
        type_=mysql.VARCHAR(length=255),
        existing_nullable=False,
    )

    op.drop_table("notifications")
