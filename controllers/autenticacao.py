from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required, login_user, logout_user

from services.autenticacao_service import autenticar_usuario

autenticacao_bp = Blueprint("autenticacao", __name__)


def dados_usuario(usuario):
    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "email": usuario.email,
        "perfil": usuario.perfil,
    }


@autenticacao_bp.route("/login", methods=["POST"])
def login():
    dados = request.get_json(silent=True) or {}

    email = str(dados.get("email", "")).strip().lower()
    senha = str(dados.get("senha", ""))

    usuario, erro, status = autenticar_usuario(email, senha)

    if erro:
        return jsonify({"erro": erro}), status

    login_user(usuario)

    return jsonify({
        "mensagem": "Login realizado com sucesso.",
        "usuario": dados_usuario(usuario),
    })


@autenticacao_bp.route("/logout", methods=["POST"])
@login_required
def logout():
    logout_user()

    return jsonify({"mensagem": "Logout realizado com sucesso."})


@autenticacao_bp.route("/me", methods=["GET"])
@login_required
def usuario_logado():
    return jsonify(dados_usuario(current_user))
