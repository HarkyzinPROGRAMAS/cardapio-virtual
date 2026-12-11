from flask import Blueprint, jsonify, request
from flask_login import current_user

from services.usuario_service import (
    criar_usuario,
    atualizar_usuario as atualizar_usuario_service,
    listar_usuarios as listar_usuarios_service
)
from auth import admin_required, PERFIS

usuarios_bp = Blueprint("usuarios", __name__)


def serializar(usuario):
    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "email": usuario.email,
        "perfil": usuario.perfil,
        "ativo": usuario.ativo,
        "criado_em": usuario.criado_em.isoformat() + "Z",
    }


@usuarios_bp.route("/usuarios/perfis", methods=["GET"])
@admin_required
def listar_perfis():
    return jsonify(list(PERFIS))


@usuarios_bp.route("/usuarios", methods=["POST"])
@admin_required
def criar_usuario_controller():
    dados = request.get_json(silent=True) or {}

    usuario, erro, status = criar_usuario(dados)

    if erro:
        return jsonify({"erro": erro}), status

    return jsonify({
        "mensagem": "Usuário criado com sucesso.",
        "usuario": serializar(usuario)
    }), status


@usuarios_bp.route("/usuarios", methods=["GET"])
@admin_required
def listar_usuarios_controller():
    return jsonify([serializar(u) for u in listar_usuarios_service()])


@usuarios_bp.route("/usuarios/<int:usuario_id>", methods=["PATCH"])
@admin_required
def atualizar_usuario_controller(usuario_id):
    dados = request.get_json(silent=True) or {}

    usuario, erro, status = atualizar_usuario_service(
        usuario_id,
        dados,
        current_user.id
    )

    if erro:
        return jsonify({"erro": erro}), status

    return jsonify({
        "mensagem": "Usuário atualizado com sucesso.",
        "usuario": serializar(usuario)
    })
