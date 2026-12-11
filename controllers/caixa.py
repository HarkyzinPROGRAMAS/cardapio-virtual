from datetime import date

from flask import Blueprint, jsonify, request

from auth import caixa_required
from services.caixa_service import resumo_do_dia

caixa_bp = Blueprint("caixa", __name__)

@caixa_bp.route("/caixa/resumo", methods=["GET"])
@caixa_required
def resumo_caixa():

    texto = request.args.get("data", "").strip()

    if texto:
        try:
            dia = date.fromisoformat(texto)
        except ValueError:
            return jsonify({"erro": "Data inválida. Use AAAA-MM-DD."}), 400
    else:
        dia = None

    return jsonify(resumo_do_dia(dia))
