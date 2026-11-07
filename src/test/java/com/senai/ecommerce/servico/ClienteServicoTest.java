package com.senai.ecommerce.servico;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.senai.ecommerce.excecao.ExclusaoNaoPermitidaException;
import com.senai.ecommerce.excecao.RegistroDuplicadoException;
import com.senai.ecommerce.excecao.RegistroNaoEncontradoException;
import com.senai.ecommerce.modelo.Cliente;
import com.senai.ecommerce.modelo.Endereco;
import com.senai.ecommerce.modelo.Pedido;
import com.senai.ecommerce.repositorio.Repositorio;
import com.senai.ecommerce.repositorio.RepositorioEmMemoria;

@DisplayName("ClienteServico")
class ClienteServicoTest {

    private static final String CPF = "123.456.789-00";

    private Repositorio<Cliente, String> clientes;
    private Repositorio<Pedido, String> pedidos;
    private ClienteServico servico;
    private Endereco endereco;

    @BeforeEach
    void prepararCenario() throws Exception {
        clientes = new RepositorioEmMemoria<>(Cliente::getCpf);
        pedidos = new RepositorioEmMemoria<>(Pedido::getNumero);
        servico = new ClienteServico(clientes, pedidos);
        endereco = new Endereco("13560-000", "Rua A", "1", "Centro", "São Carlos", "SP");
        servico.cadastrar(new Cliente("Ana", CPF, "ana@email.com", endereco));
    }

    @Test
    @DisplayName("Create/Read: cadastra e busca pelo CPF")
    void deveCadastrarEBuscar() throws Exception {
        assertEquals("Ana", servico.buscar(CPF).getNome());
    }

    @Test
    @DisplayName("Create: recusa CPF duplicado")
    void deveRecusarCpfDuplicado() {
        assertThrows(RegistroDuplicadoException.class,
                () -> servico.cadastrar(new Cliente("Outra", CPF, "outra@email.com", endereco)));
    }

    @Test
    @DisplayName("Update: altera os dados mantendo o CPF")
    void deveAtualizar() throws Exception {
        Cliente atualizado = servico.atualizar(CPF, "Ana Souza", "ana.souza@email.com", "16 99999-0000", endereco);

        assertAll(
                () -> assertEquals("Ana Souza", atualizado.getNome()),
                () -> assertEquals("ana.souza@email.com", atualizado.getEmail()),
                () -> assertEquals("16 99999-0000", atualizado.getTelefone()),
                () -> assertEquals(CPF, atualizado.getCpf()));
    }

    @Test
    @DisplayName("Update: e-mail inválido é recusado")
    void deveRecusarEmailInvalidoNaAtualizacao() {
        assertThrows(IllegalArgumentException.class,
                () -> servico.atualizar(CPF, "Ana", "sem-arroba", null, endereco));
    }

    @Test
    @DisplayName("Update/Delete: CPF inexistente lança exceção de negócio")
    void deveLancarQuandoNaoEncontrado() {
        assertAll(
                () -> assertThrows(RegistroNaoEncontradoException.class,
                        () -> servico.atualizar("000.000.000-00", "X", "x@x.com", null, endereco)),
                () -> assertThrows(RegistroNaoEncontradoException.class,
                        () -> servico.excluir("000.000.000-00")));
    }

    @Test
    @DisplayName("Delete: cliente sem pedidos é excluído")
    void deveExcluirClienteSemPedidos() throws Exception {
        servico.excluir(CPF);
        assertFalse(clientes.existe(CPF));
    }

    @Test
    @DisplayName("Delete (RESTRICT): cliente com pedidos não é excluído e a mensagem explica o motivo")
    void naoExcluiClienteComPedidos() throws Exception {
        pedidos.salvar(new Pedido("P-1", servico.buscar(CPF)));

        ExclusaoNaoPermitidaException erro = assertThrows(ExclusaoNaoPermitidaException.class,
                () -> servico.excluir(CPF));

        assertAll(
                () -> assertTrue(erro.getMessage().contains("1 pedido")),
                () -> assertTrue(clientes.existe(CPF)));
    }
}
