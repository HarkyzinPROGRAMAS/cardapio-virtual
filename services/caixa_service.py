from datetime import date, datetime, timedelta, timezone
from decimal import Decimal

from repositories.caixa_repository import (
    pagamentos_entre,
    pedidos_cancelados_entre,
    pedidos_em_aberto,
)

FUSO = timezone(timedelta(hours=-3))

METODOS = ["Pix", "Dinheiro", "Cartão"]

def _limites_do_dia(dia):
    inicio_local = datetime(dia.year, dia.month, dia.day, tzinfo=FUSO)
    fim_local = inicio_local + timedelta(days=1)

    para_utc = lambda d: d.astimezone(timezone.utc).replace(tzinfo=None)

    return para_utc(inicio_local), para_utc(fim_local)

def _dinheiro(valor):
    return str(Decimal(valor).quantize(Decimal("0.01")))

def resumo_do_dia(dia=None):
    hoje = datetime.now(FUSO).date()
    dia = dia or hoje

    inicio, fim = _limites_do_dia(dia)

    pagamentos = pagamentos_entre(inicio, fim)

    total = Decimal("0.00")
    por_metodo = {metodo: Decimal("0.00") for metodo in METODOS}
    quantidade_por_metodo = {metodo: 0 for metodo in METODOS}
    lista = []

    for pagamento in pagamentos:
        total += pagamento.valor

        if pagamento.metodo in por_metodo:
            por_metodo[pagamento.metodo] += pagamento.valor
            quantidade_por_metodo[pagamento.metodo] += 1

        lista.append({
            "pedido_id": pagamento.pedido_id,
            "mesa": pagamento.pedido.numero_mesa,
            "cliente": pagamento.pedido.nome_cliente,
            "metodo": pagamento.metodo,
            "valor": _dinheiro(pagamento.valor),
            "pago_em": pagamento.pago_em.isoformat() + "Z",
        })

    quantidade = len(pagamentos)
    ticket_medio = total / quantidade if quantidade else Decimal("0.00")

    em_aberto = pedidos_em_aberto()
    a_receber = sum((pedido.total for pedido in em_aberto), Decimal("0.00"))

    cancelados = pedidos_cancelados_entre(inicio, fim)

    return {
        "data": dia.isoformat(),
        "eh_hoje": dia == hoje,
        "total_apurado": _dinheiro(total),
        "quantidade_pagamentos": quantidade,
        "ticket_medio": _dinheiro(ticket_medio),
        "por_metodo": [
            {
                "metodo": metodo,
                "total": _dinheiro(por_metodo[metodo]),
                "quantidade": quantidade_por_metodo[metodo],
            }
            for metodo in METODOS
        ],
        "pedidos_cancelados": len(cancelados),
        "pedidos_aguardando_pagamento": len(em_aberto),
        "valor_a_receber": _dinheiro(a_receber),
        "pagamentos": lista,
        "ultimos_7_dias": _ultimos_dias(dia, 7),
    }


def _ultimos_dias(dia_final, quantidade):
    inicio_primeiro, _ = _limites_do_dia(dia_final - timedelta(days=quantidade - 1))
    _, fim_ultimo = _limites_do_dia(dia_final)

    pagamentos = pagamentos_entre(inicio_primeiro, fim_ultimo)

    totais = {}
    for i in range(quantidade):
        totais[dia_final - timedelta(days=quantidade - 1 - i)] = Decimal("0.00")

    for pagamento in pagamentos:
        data_local = pagamento.pago_em.replace(tzinfo=timezone.utc).astimezone(FUSO).date()
        if data_local in totais:
            totais[data_local] += pagamento.valor

    return [
        {"data": data.isoformat(), "total": _dinheiro(valor)}
        for data, valor in totais.items()
    ]