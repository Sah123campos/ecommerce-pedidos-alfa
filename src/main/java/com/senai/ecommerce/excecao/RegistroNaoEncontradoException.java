package com.senai.ecommerce.excecao;

/**
 * Aula 13: lançada quando se busca, atualiza ou remove um registro
 * (produto, cliente, pedido) que não existe no repositório. É checked:
 * quem chamou pode reagir — avisar o usuário, oferecer um cadastro novo.
 */
public class RegistroNaoEncontradoException extends ECommerceException {
    private final String tipo;
    private final String identificador;

    public RegistroNaoEncontradoException(String tipo, String identificador) {
        super(tipo + " não encontrado: " + identificador);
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
