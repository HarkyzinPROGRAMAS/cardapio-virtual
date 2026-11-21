import models

def pagamentos_entre(inicio, fim):

    return (
        models.Pagamento.query
        .filter(models.Pagamento.pago_em >= inicio)
        .filter(models.Pagamento.pago_em < fim)
        .order_by(models.Pagamento.pago_em.desc())
        .all()
    )

def pedidos_cancelados_entre(inicio, fim):
    
    return (
        models.Pedido.query
        .filter_by(status="Cancelado")
        .filter(models.Pedido.criado_em >= inicio)
        .filter(models.Pedido.criado_em < fim)
        .all()
    )

def pedidos_em_aberto():
    
    return (
        models.Pedido.query
        .outerjoin(models.Pagamento)
        .filter(models.Pagamento.id.is_(None))
        .filter(models.Pedido.status != "Cancelado")
        .filter(models.Pedido.arquivado.is_(False))
        .all()
    )