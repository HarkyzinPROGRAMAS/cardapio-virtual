
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from flask_migrate import Migrate

from auth import login_manager
from configdb import db
import models

from controllers.produtos import produtos_bp
from controllers.pedidos import pedidos_bp
from controllers.usuarios import usuarios_bp
from controllers.autenticacao import autenticacao_bp
from controllers.caixa import caixa_bp

load_dotenv()

DIST = os.path.join(os.path.dirname(__file__), "frontend", "dist")

app = Flask(__name__, static_folder=None)

app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")

app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = os.getenv("COOKIE_SECURE", "0") == "1"

if not app.config["SECRET_KEY"]:
    raise RuntimeError("SECRET_KEY não foi definida no arquivo .env")

db.init_app(app)
login_manager.init_app(app)
migrate = Migrate(app, db)

for blueprint in (
    produtos_bp,
    pedidos_bp,
    usuarios_bp,
    autenticacao_bp,
    caixa_bp,
):
    app.register_blueprint(blueprint, url_prefix="/api")


@app.errorhandler(404)
def nao_encontrado(erro):
    if request.path.startswith("/api/"):
        return jsonify({"erro": "Rota não encontrada."}), 404
    return erro

@app.route("/", defaults={"caminho": ""})
@app.route("/<path:caminho>")
def servir_react(caminho):
    if caminho.startswith("api/"):
        return jsonify({"erro": "Rota não encontrada."}), 404

    arquivo = os.path.join(DIST, caminho)

    if caminho and os.path.isfile(arquivo):
        return send_from_directory(DIST, caminho)

    if os.path.isfile(os.path.join(DIST, "index.html")):
        return send_from_directory(DIST, "index.html")

    return (
        "Front-end não compilado. Rode 'npm run build' em frontend/ "
        "ou use 'npm run dev' durante o desenvolvimento.",
        404,
    )

@app.cli.command("criar-usuario")
def criar_usuario_cli():
    import click
    from services.usuario_service import criar_usuario

    dados = {
        "nome": click.prompt("Nome"),
        "email": click.prompt("E-mail"),
        "senha": click.prompt("Senha", hide_input=True, confirmation_prompt=True),
        "perfil": click.prompt(
            "Perfil", type=click.Choice(["ADMIN", "CAIXA", "COZINHA", "ATENDENTE"]),
            default="ADMIN",
        ),
    }
    usuario, erro, _ = criar_usuario(dados)
    click.echo(erro or f"Usuário {usuario.email} criado como {usuario.perfil}.")
