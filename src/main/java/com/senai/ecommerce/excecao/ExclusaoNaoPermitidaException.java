package com.senai.ecommerce.excecao;

/**
 * Aula 13: a "violação de chave estrangeira" traduzida em mensagem de
 * negócio. Lançada quando a política de exclusão é RESTRICT e o registro
 * ainda tem dependentes — por exemplo, excluir um cliente que tem pedidos.
 */
public class ExclusaoNaoPermitidaException extends ECommerceException {
    private final String tipo;
    private final String identificador;

    public ExclusaoNaoPermitidaException(String tipo, String identificador, String motivo) {
        super("Não é possível excluir " + tipo + " " + identificador + ": " + motivo);
        this.tipo = tipo;
        this.identificador = identificador;
    }

    public String getTipo() {
        return tipo;
    }

    public String getIdentificador() {
        return identificador;
    }
}
