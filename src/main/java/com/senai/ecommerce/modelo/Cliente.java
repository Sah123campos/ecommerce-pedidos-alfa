package com.senai.ecommerce.modelo;

import com.senai.ecommerce.util.Validador;
import jakarta.persistence.*;

/**
 * Aula 09: todo cliente nasce validado. Nome, CPF e e-mail inválidos
 * são defeito de quem chamou o cadastro — por isso as validações usam
 * {@link IllegalArgumentException} (via {@link Validador}), unchecked,
 * em vez de uma exceção customizada: não há nada de útil a fazer em
 * tempo de execução além de corrigir o dado enviado.
 */
@Entity
@Table(name = "clientes")
public class Cliente extends Pessoa {
    @Id
    private String cpf;
    @Version
    private Long versao;
    private String telefone;
    @Embedded
    private Endereco endereco;

    protected Cliente() {}

    // construtor chama os próprios setters para que a validação exista
    // em um único lugar, não duplicada aqui
    public Cliente(String nome, String cpf, String email, Endereco endereco) {
        super(nome, email);
        setCpf(cpf);
        this.endereco = endereco;
    }

    @Override
    protected String tipoPessoa() { return "cliente"; }

    public String getCpf() {
        return cpf;
    }

    public void setCpf(String cpf) {
        // validação simples de formato (11 dígitos); não verifica os dígitos
        // verificadores do CPF — isso fica para quando houver uma regra de
        // negócio real exigindo isso
        Validador.exigirCpfValido(cpf, "CPF inválido: " + cpf);
        this.cpf = cpf;
    }

    public String getTelefone() {
        return telefone;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }

    public Endereco getEndereco() {
        return endereco;
    }

    public void setEndereco(Endereco endereco) {
        this.endereco = endereco;
    }

    @Override
    public String toString() {
        return "Cliente [nome=" + getNome() + ", cpf=" + cpf + ", email=" + getEmail() + ", telefone=" + telefone + ", endereco="
                + endereco + "]";
    }
}
