"""Novos perfis de usuario (ADMIN, CAIXA, COZINHA, ATENDENTE)

Revision ID: e41a9c0b7d52
Revises: c80b2635a37d
Create Date: 2026-11-18 12:00:00

"""
from alembic import op
import sqlalchemy as sa


revision = 'e41a9c0b7d52'
down_revision = 'c80b2635a37d'
branch_labels = None
depends_on = None


def upgrade():
    # O antigo perfil FUNCIONARIO vira ATENDENTE.
    op.execute("UPDATE usuarios SET perfil = 'ATENDENTE' WHERE perfil = 'FUNCIONARIO'")


def downgrade():
    op.execute(
        "UPDATE usuarios SET perfil = 'FUNCIONARIO' "
        "WHERE perfil IN ('ATENDENTE', 'CAIXA', 'COZINHA')"
    )
