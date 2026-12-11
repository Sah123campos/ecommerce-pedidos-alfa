package com.senai.ecommerce.modelo;

import com.senai.ecommerce.util.Validador;

public class Funcionario extends Pessoa {
    private final String matricula;

    public Funcionario(String nome, String email, String matricula) {
        super(nome, email);
        Validador.exigirNaoVazio(matricula, "Matrícula é obrigatória");
        this.matricula = matricula;
    }

    @Override
    protected String tipoPessoa() { return "funcionário"; }

    public String getMatricula() { return matricula; }
}
