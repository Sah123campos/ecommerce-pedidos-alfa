package com.senai.ecommerce.excecao;

/**
 * Aula 13: lançada ao cadastrar um registro cujo identificador já existe
 * (mesmo código de produto, mesmo CPF, mesmo número de pedido). Protege a
 * integridade do repositório: um cadastro novo nunca sobrescreve outro.
 */
public class RegistroDuplicadoException extends ECommerceException {
    private final String tipo;
    private final String identificador;

    public RegistroDuplicadoException(String tipo, String identificador) {
        super(tipo + " já cadastrado: " + identificador);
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
