from decimal import Decimal, InvalidOperation

from repositories.produto_repository import (
    listar_todos,
    buscar_por_id,
    criar as criar_produto_no_banco,
    salvar as salvar_produto
)

CATEGORIAS_VALIDAS = [
    "Cafe", "Bebidas", "Salgados", "Doces", "Extras", "Lanches", "Outros"
]


def listar_produtos():
    return listar_todos()


def criar_produto(dados):
    nome = str(dados.get("nome", "")).strip()
    preco_recebido = dados.get("preco")
    disponivel = dados.get("disponivel", True)
    categoria = str(dados.get("categoria", "Outros")).strip()

    categorias_validas = [
    "Cafe",
    "Bebidas",
    "Salgados",
    "Doces",
    "Extras",
    "Lanches",
    "Outros"
    ]

    if categoria not in categorias_validas:
        return None, "Categoria inválida."

    if not nome or preco_recebido is None:
        return None, "Informe nome e preço do produto."

    try:
        preco = Decimal(str(preco_recebido))
    except (InvalidOperation, ValueError):
        return None, "O preço informado é inválido."

    if preco < 0:
        return None, "O preço não pode ser negativo."

    produto = criar_produto_no_banco(
        nome,
        preco,
        disponivel,
        categoria
    )

    return produto, None


def atualizar_produto(produto_id, dados):
    produto = buscar_por_id(produto_id)

    if not produto:
        return None, "Produto não encontrado.", 404

    if "nome" in dados:
        nome = str(dados["nome"]).strip()
        if not nome:
            return None, "O nome não pode ficar vazio.", 400
        produto.nome = nome

    if "preco" in dados:
        try:
            preco = Decimal(str(dados["preco"]))
        except (InvalidOperation, ValueError):
            return None, "O preço informado é inválido.", 400
        if preco < 0:
            return None, "O preço não pode ser negativo.", 400
        produto.preco = preco

    if "categoria" in dados:
        categoria = str(dados["categoria"]).strip()
        if categoria not in CATEGORIAS_VALIDAS:
            return None, "Categoria inválida.", 400
        produto.categoria = categoria

    if "disponivel" in dados:
        if not isinstance(dados["disponivel"], bool):
            return None, "O campo 'disponivel' deve ser verdadeiro ou falso.", 400
        produto.disponivel = dados["disponivel"]

    return salvar_produto(produto), None, 200
