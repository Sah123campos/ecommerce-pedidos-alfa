package com.senai.ecommerce.servico;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import com.senai.ecommerce.excecao.EstoqueInsuficienteException;
import com.senai.ecommerce.excecao.ExclusaoNaoPermitidaException;
import com.senai.ecommerce.excecao.PagamentoRecusadoException;
import com.senai.ecommerce.excecao.PedidoInvalidoException;
import com.senai.ecommerce.excecao.RegistroDuplicadoException;
import com.senai.ecommerce.excecao.RegistroNaoEncontradoException;
import com.senai.ecommerce.modelo.Cliente;
import com.senai.ecommerce.modelo.Endereco;
import com.senai.ecommerce.modelo.Pedido;
import com.senai.ecommerce.modelo.Produto;
import com.senai.ecommerce.modelo.SituacaoDoPedido;
import com.senai.ecommerce.modelo.pagamento.Boleto;
import com.senai.ecommerce.modelo.pagamento.Pix;
import com.senai.ecommerce.repositorio.Repositorio;
import com.senai.ecommerce.repositorio.RepositorioEmMemoria;

@DisplayName("PedidoServico")
class PedidoServicoTest {

    private static final String CPF = "123.456.789-00";

    private Repositorio<Pedido, String> pedidos;
    private PedidoServico servico;
    private Produto mouse;
    private Produto teclado;

    @BeforeEach
    void prepararCenario() {
        pedidos = new RepositorioEmMemoria<>(Pedido::getNumero);
        Repositorio<Produto, String> produtos = new RepositorioEmMemoria<>(Produto::getCodigo);
        Repositorio<Cliente, String> clientes = new RepositorioEmMemoria<>(Cliente::getCpf);
        servico = new PedidoServico(pedidos, produtos, clientes);

        mouse = new Produto("MS-01", "Mouse", 50.00, 10);
        teclado = new Produto("TC-01", "Teclado", 100.00, 2);
        produtos.salvar(mouse);
        produtos.salvar(teclado);
        clientes.salvar(new Cliente("Ana", CPF, "ana@email.com",
                new Endereco("13560-000", "Rua A", "1", "Centro", "São Carlos", "SP")));
    }

    private Pix pix() {
        return new Pix(new BigDecimal("1000.00"), "ana@email.com");
    }

    @Nested
    @DisplayName("CRUD de pedido e itens")
    class Crud {

        @Test
        @DisplayName("Create/Read: cria pedido aberto e busca pelo número")
        void deveCriarEBuscar() throws Exception {
            servico.criar("P-1", CPF);

            Pedido pedido = servico.buscar("P-1");
            assertAll(
                    () -> assertEquals(SituacaoDoPedido.ABERTO, pedido.getSituacao()),
                    () -> assertEquals(1, servico.listarPorCliente(CPF).size()));
        }

        @Test
        @DisplayName("Create: recusa número duplicado e cliente inexistente")
        void deveRecusarDuplicadoEClienteInexistente() throws Exception {
            servico.criar("P-1", CPF);

            assertAll(
                    () -> assertThrows(RegistroDuplicadoException.class, () -> servico.criar("P-1", CPF)),
                    () -> assertThrows(RegistroNaoEncontradoException.class,
                            () -> servico.criar("P-2", "000.000.000-00")),
                    () -> assertThrows(IllegalArgumentException.class, () -> servico.criar("", CPF)));
        }

        @Test
        @DisplayName("ItemPedido: adiciona item baixando estoque e remove devolvendo")
        void deveAdicionarERemoverItem() throws Exception {
            servico.criar("P-1", CPF);

            servico.adicionarItem("P-1", "MS-01", 3);
            assertEquals(7, mouse.getQuantidadeEmEstoque());

            servico.removerItem("P-1", "MS-01");
            assertAll(
                    () -> assertEquals(10, mouse.getQuantidadeEmEstoque()),
                    () -> assertTrue(servico.buscar("P-1").getItens().isEmpty()));
        }

        @Test
        @DisplayName("ItemPedido: remover item que não está no pedido lança exceção")
        void deveLancarAoRemoverItemInexistente() throws Exception {
            servico.criar("P-1", CPF);
            assertThrows(RegistroNaoEncontradoException.class, () -> servico.removerItem("P-1", "MS-01"));
        }

        @Test
        @DisplayName("ItemPedido: produto fora de linha não entra em pedido")
        void naoAceitaProdutoInativo() throws Exception {
            servico.criar("P-1", CPF);
            mouse.setAtivo(false);

            assertThrows(PedidoInvalidoException.class, () -> servico.adicionarItem("P-1", "MS-01", 1));
            assertEquals(10, mouse.getQuantidadeEmEstoque());
        }

        @Test
        @DisplayName("Update: paga o pedido pelo serviço")
        void devePagar() throws Exception {
            servico.criar("P-1", CPF);
            servico.adicionarItem("P-1", "MS-01", 1);

            assertEquals(SituacaoDoPedido.PAGO, servico.pagar("P-1", pix()).getSituacao());
        }

        @Test
        @DisplayName("Cancelar: pedido pago vira CANCELADO e devolve o estoque")
        void deveCancelarPedidoPago() throws Exception {
            servico.criar("P-1", CPF);
            servico.adicionarItem("P-1", "MS-01", 4);
            servico.pagar("P-1", pix());

            Pedido cancelado = servico.cancelar("P-1");

            assertAll(
                    () -> assertEquals(SituacaoDoPedido.CANCELADO, cancelado.getSituacao()),
                    () -> assertEquals(10, mouse.getQuantidadeEmEstoque()),
                    () -> assertTrue(pedidos.existe("P-1")),
                    () -> assertThrows(PedidoInvalidoException.class, () -> servico.cancelar("P-1")),
                    () -> assertThrows(PedidoInvalidoException.class, () -> servico.pagar("P-1", pix())));
        }
    }

    @Nested
    @DisplayName("Políticas de exclusão")
    class Exclusao {

        @Test
        @DisplayName("Pedido aberto: excluído junto com os itens (CASCADE) e estoque devolvido")
        void excluiPedidoAbertoEmCascata() throws Exception {
            servico.criar("P-1", CPF);
            servico.adicionarItem("P-1", "MS-01", 2);
            servico.adicionarItem("P-1", "TC-01", 1);

            servico.excluir("P-1");

            assertAll(
                    () -> assertFalse(pedidos.existe("P-1")),
                    () -> assertEquals(10, mouse.getQuantidadeEmEstoque()),
                    () -> assertEquals(2, teclado.getQuantidadeEmEstoque()));
        }

        @Test
        @DisplayName("Pedido pago: não se exclui (RESTRICT) — orienta a cancelar")
        void naoExcluiPedidoPago() throws Exception {
            servico.criar("P-1", CPF);
            servico.adicionarItem("P-1", "MS-01", 1);
            servico.pagar("P-1", pix());

            ExclusaoNaoPermitidaException erro = assertThrows(ExclusaoNaoPermitidaException.class,
                    () -> servico.excluir("P-1"));
            assertAll(
                    () -> assertTrue(erro.getMessage().contains("cancelamento")),
                    () -> assertTrue(pedidos.existe("P-1")));
        }

        @Test
        @DisplayName("Pedido cancelado: permanece no histórico")
        void naoExcluiPedidoCancelado() throws Exception {
            servico.criar("P-1", CPF);
            servico.cancelar("P-1");

            assertThrows(ExclusaoNaoPermitidaException.class, () -> servico.excluir("P-1"));
        }

        @Test
        @DisplayName("Pedido inexistente: exclusão lança exceção, nunca passa em silêncio")
        void excluirInexistenteLanca() {
            assertThrows(RegistroNaoEncontradoException.class, () -> servico.excluir("P-404"));
        }
    }

    @Nested
    @DisplayName("Finalização transacional")
    class Transacao {

        private Map<String, Integer> itens(int qtdMouse, int qtdTeclado) {
            Map<String, Integer> itens = new LinkedHashMap<>();
            itens.put("MS-01", qtdMouse);
            itens.put("TC-01", qtdTeclado);
            return itens;
        }

        @Test
        @DisplayName("Caminho feliz: grava o pedido pago e baixa o estoque de todos os itens")
        void deveFinalizarPorInteiro() throws Exception {
            Pedido pedido = servico.finalizarPedido("P-1", CPF, itens(2, 1), pix());

            assertAll(
                    () -> assertEquals(SituacaoDoPedido.PAGO, pedido.getSituacao()),
                    () -> assertTrue(pedidos.existe("P-1")),
                    () -> assertEquals(8, mouse.getQuantidadeEmEstoque()),
                    () -> assertEquals(1, teclado.getQuantidadeEmEstoque()));
        }

        @Test
        @DisplayName("Rollback: estoque insuficiente no 2º item desfaz a baixa do 1º")
        void deveDesfazerQuandoEstoqueFalta() {
            assertThrows(EstoqueInsuficienteException.class,
                    () -> servico.finalizarPedido("P-1", CPF, itens(2, 5), pix()));

            assertAll(
                    () -> assertFalse(pedidos.existe("P-1")),
                    () -> assertEquals(10, mouse.getQuantidadeEmEstoque()),
                    () -> assertEquals(2, teclado.getQuantidadeEmEstoque()));
        }

        @Test
        @DisplayName("Rollback: pagamento não aprovado devolve todo o estoque e não grava o pedido")
        void deveDesfazerQuandoPagamentoRecusado() {
            Boleto boleto = new Boleto(new BigDecimal("200.00"), LocalDate.now().plusDays(3));

            assertThrows(PagamentoRecusadoException.class,
                    () -> servico.finalizarPedido("P-1", CPF, itens(2, 1), boleto));

            assertAll(
                    () -> assertFalse(pedidos.existe("P-1")),
                    () -> assertEquals(10, mouse.getQuantidadeEmEstoque()),
                    () -> assertEquals(2, teclado.getQuantidadeEmEstoque()));
        }

        @Test
        @DisplayName("Produto inexistente: nada é alterado")
        void naoAlteraNadaComProdutoInexistente() {
            Map<String, Integer> itens = new LinkedHashMap<>();
            itens.put("MS-01", 1);
            itens.put("XX-99", 1);

            assertThrows(RegistroNaoEncontradoException.class,
                    () -> servico.finalizarPedido("P-1", CPF, itens, pix()));
            assertEquals(10, mouse.getQuantidadeEmEstoque());
        }
    }
}
