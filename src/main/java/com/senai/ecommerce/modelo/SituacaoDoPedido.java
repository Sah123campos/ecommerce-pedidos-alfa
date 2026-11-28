package com.senai.ecommerce.modelo;

// ciclo de vida do pedido: nasce ABERTO, vira PAGO quando o pagamento é
// aprovado (Pedido.pagar) e nunca volta para ABERTO.
// Aula 13: pedido não se exclui depois de pago — cancela-se (CANCELADO),
// para que o registro histórico e fiscal continue existindo.
public enum SituacaoDoPedido {
    ABERTO,
    PAGO,
    CANCELADO
}
