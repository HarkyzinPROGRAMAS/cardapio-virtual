from flask import Blueprint, jsonify, request
from auth import admin_required

from services.produto_service import (
    listar_produtos,
    criar_produto as criar_produto_service,
    atualizar_produto as atualizar_produto_service
)

produtos_bp = Blueprint("produtos", __name__)


def serializar(produto):
    return {
        "id": produto.id,
        "nome": produto.nome,
        "preco": str(produto.preco),
        "disponivel": produto.disponivel,
        "categoria": produto.categoria,
    }


@produtos_bp.route("/produtos", methods=["GET"])
def listar_produtos_controller():
    return jsonify([serializar(p) for p in listar_produtos()])


@produtos_bp.route("/produtos", methods=["POST"])
@admin_required
def criar_produto_controller():
    dados = request.get_json(silent=True) or {}

    produto, erro = criar_produto_service(dados)

    if erro:
        return jsonify({"erro": erro}), 400

    return jsonify({
        "mensagem": "Produto criado com sucesso.",
        "produto": serializar(produto)
    }), 201


@produtos_bp.route("/produtos/<int:produto_id>", methods=["PATCH"])
@admin_required
def atualizar_produto_controller(produto_id):
    dados = request.get_json(silent=True) or {}

    produto, erro, status = atualizar_produto_service(produto_id, dados)

    if erro:
        return jsonify({"erro": erro}), status

    return jsonify({
        "mensagem": "Produto atualizado com sucesso.",
        "produto": serializar(produto)
    })
