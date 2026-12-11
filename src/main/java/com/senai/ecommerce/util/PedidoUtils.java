package com.senai.ecommerce.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class PedidoUtils {
    public static final String NUMERO = "Número";
    public static final String SUBTOTAL = "Subtotal";
    public static final String FRETE = "Frete";
    public static final String DESCONTO = "Desconto";
    public static final String RECIBO = "Recibo";

    private PedidoUtils() {}

    public static BigDecimal decimal(double valor) {
        if (!Double.isFinite(valor)) throw new IllegalArgumentException("Valor monetário inválido");
        return BigDecimal.valueOf(valor);
    }

    public static BigDecimal moeda(BigDecimal valor) {
        return valor.setScale(2, RoundingMode.HALF_UP);
    }

    public static String resumo(String numero, BigDecimal subtotal, BigDecimal frete,
            BigDecimal desconto, String recibo) {
        return "%s: %s | %s: R$ %s | %s: R$ %s | %s: R$ %s | %s: %s"
                .formatted(NUMERO, numero, SUBTOTAL, moeda(subtotal), FRETE, moeda(frete),
                        DESCONTO, moeda(desconto), RECIBO, recibo);
    }
}
