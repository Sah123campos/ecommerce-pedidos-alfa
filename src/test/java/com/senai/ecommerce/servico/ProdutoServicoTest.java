package com.senai.ecommerce.servico;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.senai.ecommerce.excecao.RegistroDuplicadoException;
import com.senai.ecommerce.excecao.RegistroNaoEncontradoException;
import com.senai.ecommerce.modelo.Cliente;
import com.senai.ecommerce.modelo.Endereco;
import com.senai.ecommerce.modelo.Pedido;
import com.senai.ecommerce.modelo.Produto;
import com.senai.ecommerce.repositorio.Repositorio;
import com.senai.ecommerce.repositorio.RepositorioEmMemoria;

@DisplayName("ProdutoServico")
class ProdutoServicoTest {

    private Repositorio<Produto, String> produtos;
    private Repositorio<Pedido, String> pedidos;
    private ProdutoServico servico;

    @BeforeEach
    void prepararCenario() throws Exception {
        produtos = new RepositorioEmMemoria<>(Produto::getCodigo);
        pedidos = new RepositorioEmMemoria<>(Pedido::getNumero);
        servico = new ProdutoServico(produtos, pedidos);
        servico.cadastrar(new Produto("MS-01", "Mouse", 50.00, 10));
    }

    @Test
    @DisplayName("Create/Read: cadastra e busca pelo código")
    void deveCadastrarEBuscar() throws Exception {
        assertEquals("Mouse", servico.buscar("MS-01").getNome());
    }

    @Test
    @DisplayName("Create: recusa código duplicado")
    void deveRecusarCodigoDuplicado() {
        assertThrows(RegistroDuplicadoException.class,
                () -> servico.cadastrar(new Produto("MS-01", "Outro", 10.00, 1)));
    }

    @Test
    @DisplayName("Read: busca de código inexistente lança exceção de negócio")
    void deveLancarQuandoNaoEncontrado() {
        assertThrows(RegistroNaoEncontradoException.class, () -> servico.buscar("XX"));
    }

    @Test
    @DisplayName("Read/Update/Delete: código vazio é recusado antes de qualquer alteração")
    void deveRecusarCodigoVazio() {
        assertAll(
                () -> assertThrows(IllegalArgumentException.class, () -> servico.buscar(" ")),
                () -> assertThrows(IllegalArgumentException.class, () -> servico.atualizarEstoque(null, 1)),
                () -> assertThrows(IllegalArgumentException.class, () -> servico.excluir("")));
    }

    @Test
    @DisplayName("Update: altera nome, descrição e preço")
    void deveAtualizarDados() throws Exception {
        Produto atualizado = servico.atualizar("MS-01", "Mouse Gamer", "RGB", 120.00);

        assertAll(
                () -> assertEquals("Mouse Gamer", atualizado.getNome()),
                () -> assertEquals("RGB", atualizado.getDescricao()),
                () -> assertEquals(120.00, atualizado.getPreco().doubleValue(), 0.0001));
    }

    @Test
    @DisplayName("Update parcial: altera só o estoque")
    void deveAtualizarSoOEstoque() throws Exception {
        Produto produto = servico.atualizarEstoque("MS-01", 3);

        assertAll(
                () -> assertEquals(3, produto.getQuantidadeEmEstoque()),
                () -> assertEquals("Mouse", produto.getNome()));
    }

    @Test
    @DisplayName("Update: produto inexistente não é atualizado em silêncio")
    void naoAtualizaProdutoInexistente() {
        assertThrows(RegistroNaoEncontradoException.class, () -> servico.atualizarEstoque("XX", 1));
    }

    @Test
    @DisplayName("Delete: produto nunca vendido é apagado de vez")
    void deveExcluirFisicamenteQuandoNuncaVendido() throws Exception {
        assertAll(
                () -> assertTrue(servico.excluir("MS-01")),
                () -> assertFalse(produtos.existe("MS-01")));
    }

    @Test
    @DisplayName("Delete: produto que está em pedido sofre soft delete e some do catálogo")
    void deveFazerSoftDeleteQuandoJaVendido() throws Exception {
        Produto mouse = servico.buscar("MS-01");
        Cliente cliente = new Cliente("Ana", "123.456.789-00", "ana@email.com",
                new Endereco("13560-000", "Rua A", "1", "Centro", "São Carlos", "SP"));
        Pedido pedido = new Pedido("P-1", cliente);
        pedido.adicionarItem(mouse, 1);
        pedidos.salvar(pedido);

        boolean apagadoDeVez = servico.excluir("MS-01");

        assertAll(
                () -> assertFalse(apagadoDeVez),
                () -> assertTrue(produtos.existe("MS-01")),
                () -> assertFalse(mouse.isAtivo()),
                () -> assertTrue(servico.listarAtivos().isEmpty()),
                () -> assertEquals(List.of(mouse), servico.listarTodos()));
    }

    @Test
    @DisplayName("Update: produto desativado pode ser reativado")
    void deveReativarProduto() throws Exception {
        servico.buscar("MS-01").setAtivo(false);

        assertTrue(servico.reativar("MS-01").isAtivo());
        assertSame(servico.buscar("MS-01"), servico.listarAtivos().get(0));
    }
}
