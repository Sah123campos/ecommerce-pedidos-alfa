package com.senai.ecommerce.integracao;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import java.util.LinkedHashMap;

import com.senai.ecommerce.excecao.EstoqueInsuficienteException;
import com.senai.ecommerce.modelo.Cliente;
import com.senai.ecommerce.modelo.Endereco;
import com.senai.ecommerce.modelo.Funcionario;
import com.senai.ecommerce.modelo.Produto;
import com.senai.ecommerce.modelo.SituacaoDoPedido;
import com.senai.ecommerce.modelo.pagamento.Pix;
import com.senai.ecommerce.repositorio.CatalogoJdbc;
import com.senai.ecommerce.servico.ClienteServico;
import com.senai.ecommerce.servico.PedidoServico;
import com.senai.ecommerce.servico.ProdutoServico;
import com.senai.ecommerce.util.PedidoUtils;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:persistencia;DB_CLOSE_DELAY=-1")
class PersistenciaPedidosTest {
    @Autowired ClienteServico clientes;
    @Autowired ProdutoServico produtos;
    @Autowired PedidoServico pedidos;
    @Autowired CatalogoJdbc catalogo;
    @Autowired JdbcTemplate jdbc;

    @Test
    void confirmaNoBancoEReverteEstoqueQuandoFinalizacaoFalha() throws Exception {
        String cpf = "00000000009";
        clientes.cadastrar(new Cliente("Cliente teste", cpf, "c@example.invalid",
                new Endereco("00000000", "Demo", "1", "Demo", "Demo", "SP")));
        produtos.cadastrar(new Produto("p-a", "Produto A", new BigDecimal("0.10"), 5));
        produtos.cadastrar(new Produto("p-b", "Produto B", new BigDecimal("0.20"), 5));
        var itens = new LinkedHashMap<String, Integer>();
        itens.put("p-a", 3);
        itens.put("p-b", 1);

        var pago = pedidos.finalizarPedido("ok", cpf, itens, new Pix(new BigDecimal("0.50"), "DEMO"));
        assertEquals(new BigDecimal("0.50"), pago.calcularValorTotal());
        assertEquals(new BigDecimal("0.50"), pedidos.buscar("ok").calcularValorTotal());
        assertEquals(SituacaoDoPedido.PAGO, pedidos.buscar("ok").getSituacao());
        assertEquals(pago.getComprovante(), pedidos.buscar("ok").getComprovante());
        assertEquals(2, catalogo.itensDoPedido("ok").size());
        assertEquals(2, catalogo.buscar("p-a").orElseThrow().getQuantidadeEmEstoque());
        assertEquals(4, catalogo.buscar("p-b").orElseThrow().getQuantidadeEmEstoque());

        itens.put("p-a", 1);
        itens.put("p-b", 99);
        assertThrows(EstoqueInsuficienteException.class,
                () -> pedidos.finalizarPedido("erro", cpf, itens, new Pix(new BigDecimal("0.50"), "DEMO")));
        assertEquals(2, catalogo.buscar("p-a").orElseThrow().getQuantidadeEmEstoque());
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM pedidos WHERE numero = ?", Integer.class, "erro"));
        assertTrue(PedidoUtils.resumo("ok", pago.calcularValorTotal(), BigDecimal.ZERO, BigDecimal.ZERO,
                pago.getComprovante()).contains("Subtotal: R$ 0.50"));
    }

    @Test
    void executaCrudJdbcDeProduto() {
        var produto = new Produto("jdbc", "Mouse", new BigDecimal("99.90"), 10);
        produto.setDescricao("Modelo de teste");
        catalogo.salvar(produto);
        assertEquals("Modelo de teste", catalogo.buscar("jdbc").orElseThrow().getDescricao());
        produto.setPreco(new BigDecimal("109.90"));
        assertTrue(catalogo.atualizar(produto));
        assertEquals(new BigDecimal("109.90"), catalogo.buscar("jdbc").orElseThrow().getPreco());
        assertTrue(catalogo.excluir("jdbc"));
        assertTrue(catalogo.buscar("jdbc").isEmpty());
        assertFalse(catalogo.excluir("jdbc"));
    }

    @Test
    void funcionarioHerdouAsValidacoesDePessoa() {
        var funcionario = new Funcionario("Operador", "operador@example.invalid", "F1");
        assertEquals("F1", funcionario.getMatricula());
        assertThrows(IllegalArgumentException.class, () -> funcionario.setNome(""));
        assertThrows(IllegalArgumentException.class, () -> funcionario.setEmail("invalido"));
        assertThrows(IllegalArgumentException.class, () -> new Funcionario("Operador", "operador@example.invalid", ""));
        assertThrows(IllegalArgumentException.class, () -> new Produto("x", "X", new BigDecimal("0.001"), 1));
    }
}
