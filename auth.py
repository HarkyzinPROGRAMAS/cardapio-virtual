from functools import wraps

from flask import jsonify
from flask_login import LoginManager, current_user

from configdb import db
import models

ADMIN = "ADMIN"
CAIXA = "CAIXA"
COZINHA = "COZINHA"
ATENDENTE = "ATENDENTE"

PERFIS = (ADMIN, CAIXA, COZINHA, ATENDENTE)

login_manager = LoginManager()

@login_manager.user_loader
def carregar_usuario(usuario_id):
    usuario = db.session.get(models.Usuario, int(usuario_id))

    if usuario is None or not usuario.ativo:
        return None

    return usuario

@login_manager.unauthorized_handler
def nao_autenticado():
    return jsonify({"erro": "Faça login para acessar esta rota."}), 401


def perfis_required(*perfis_permitidos):

    def decorador(funcao):
        @wraps(funcao)
        def rota_protegida(*args, **kwargs):
            if not current_user.is_authenticated:
                return nao_autenticado()

            if current_user.perfil not in perfis_permitidos:
                return jsonify({
                    "erro": "Você não tem permissão para acessar esta rota."
                }), 403

            return funcao(*args, **kwargs)

        return rota_protegida

    return decorador

admin_required = perfis_required(ADMIN)
caixa_required = perfis_required(ADMIN, CAIXA)
equipe_required = perfis_required(*PERFIS)