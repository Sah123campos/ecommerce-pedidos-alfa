package com.senai.ecommerce.modelo;

import com.senai.ecommerce.util.Validador;
import jakarta.persistence.MappedSuperclass;

@MappedSuperclass
public abstract class Pessoa {
    private String nome;
    private String email;

    protected Pessoa() {}

    protected Pessoa(String nome, String email) {
        setNome(nome);
        setEmail(email);
    }

    public String getNome() { return nome; }

    public void setNome(String nome) {
        Validador.exigirNaoVazio(nome, "Nome do " + tipoPessoa() + " é obrigatório");
        this.nome = nome;
    }

    protected abstract String tipoPessoa();

    public String getEmail() { return email; }

    public void setEmail(String email) {
        Validador.exigirEmailValido(email, "E-mail inválido: " + email);
        this.email = email;
    }
}
