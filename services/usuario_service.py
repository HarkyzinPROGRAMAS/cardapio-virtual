from repositories.usuario_repository import (
    buscar_por_email,
    buscar_por_id,
    criar_usuario as salvar_usuario,
    atualizar_usuario as salvar_atualizacao,
    listar_todos
)

PERFIS_VALIDOS = ["ADMIN", "CAIXA", "COZINHA", "ATENDENTE"]

def criar_usuario(dados):
    nome = str(dados.get("nome", "")).strip()
    email = str(dados.get("email", "")).strip().lower()
    senha = str(dados.get("senha", ""))
    perfil = str(
        dados.get("perfil", "ATENDENTE")
    ).strip().upper()

    if "@" not in email:
        return None, "Informe um e-mail válido.", 400

    if not nome or not email or not senha:
        return None, "Informe nome, e-mail e senha.", 400

    if len(senha) < 8:
        return None, "A senha deve ter pelo menos 8 caracteres.", 400

    if perfil not in PERFIS_VALIDOS:
        return None, "Perfil inválido.", 400

    usuario_existente = buscar_por_email(email)

    if usuario_existente:
        return None, "Já existe um usuário com este e-mail.", 400

    usuario = salvar_usuario(
        nome,
        email,
        senha,
        perfil
    )

    return usuario, None, 201

def listar_usuarios():
    return listar_todos()

def atualizar_usuario(usuario_id, dados, usuario_logado_id):
    usuario = buscar_por_id(usuario_id)

    if not usuario:
        return None, "Usuário não encontrado.", 404

    campos = {}

    if "nome" in dados:
        nome = str(dados["nome"]).strip()
        if not nome:
            return None, "O nome não pode ficar vazio.", 400
        campos["nome"] = nome

    if "perfil" in dados:
        perfil = str(dados["perfil"]).strip().upper()
        if perfil not in PERFIS_VALIDOS:
            return None, "Perfil inválido.", 400
        campos["perfil"] = perfil

    if "ativo" in dados:
        if not isinstance(dados["ativo"], bool):
            return None, "O campo 'ativo' deve ser verdadeiro ou falso.", 400
        campos["ativo"] = dados["ativo"]

    if usuario.id == usuario_logado_id:
        if campos.get("ativo") is False:
            return None, "Você não pode desativar a si mesmo.", 400
        if "perfil" in campos and campos["perfil"] != "ADMIN":
            return None, "Você não pode remover seu próprio acesso de administrador.", 400

    senha = dados.get("senha")
    if senha:
        if len(str(senha)) < 8:
            return None, "A senha deve ter pelo menos 8 caracteres.", 400
        campos["senha"] = str(senha)

    usuario = salvar_atualizacao(usuario, campos)

    return usuario, None, 200