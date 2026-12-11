package com.senai.ecommerce;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import com.senai.ecommerce.excecao.EstoqueInsuficienteException;
import com.senai.ecommerce.modelo.Cliente;
import com.senai.ecommerce.modelo.Endereco;
import com.senai.ecommerce.modelo.Produto;
import com.senai.ecommerce.modelo.pagamento.Pix;
import com.senai.ecommerce.repositorio.CatalogoJdbc;
import com.senai.ecommerce.servico.ClienteServico;
import com.senai.ecommerce.servico.PedidoServico;
import com.senai.ecommerce.servico.ProdutoServico;
import com.senai.ecommerce.util.PedidoUtils;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("demo")
public class DemonstracaoPedidos implements CommandLineRunner {
    private final ClienteServico clientes;
    private final ProdutoServico produtos;
    private final PedidoServico pedidos;
    private final CatalogoJdbc jdbc;

    public DemonstracaoPedidos(ClienteServico clientes, ProdutoServico produtos,
            PedidoServico pedidos, CatalogoJdbc jdbc) {
        this.clientes = clientes;
        this.produtos = produtos;
        this.pedidos = pedidos;
        this.jdbc = jdbc;
    }

    @Override
    public void run(String... args) throws Exception {
        String codigo = UUID.randomUUID().toString();
        String pedidoId = "DEMO-" + codigo;
        String cpf = "00000000001";
        String teclado = "teclado-" + codigo;
        String mouse = "mouse-" + codigo;
        BigDecimal cem = new BigDecimal("100.00");
        BigDecimal cinquenta = new BigDecimal("50.00");

        if (clientes.listarTodos().stream().noneMatch(c -> c.getCpf().equals(cpf))) {
            var endereco = new Endereco("00000000", "Rua fictícia", "1", "Demo", "Demo", "SP");
            clientes.cadastrar(new Cliente("Cliente Demo", cpf, "cliente@example.invalid", endereco));
        }
        produtos.cadastrar(new Produto(teclado, "Teclado Demo", cem, 5));
        produtos.cadastrar(new Produto(mouse, "Mouse Demo", cinquenta, 5));
        Map<String, Integer> itens = new LinkedHashMap<>();
        itens.put(teclado, 2);
        itens.put(mouse, 1);

        var pedido = pedidos.finalizarPedido(pedidoId, cpf, itens, new Pix(new BigDecimal("250.00"), "DEMO"));
        System.out.println("\n=== Demonstração Redline Store ===");
        System.out.println("Cliente cadastrado: " + cpf);
        System.out.println("Situação: " + pedido.getSituacao());
        System.out.println(PedidoUtils.resumo(pedidoId, pedido.calcularValorTotal(),
                BigDecimal.ZERO, BigDecimal.ZERO, pedido.getComprovante()));
        jdbc.itensDoPedido(pedidoId).forEach(System.out::println);
        System.out.printf("Estoque conferido via SELECT: teclado %d; mouse %d%n",
                jdbc.buscar(teclado).orElseThrow().getQuantidadeEmEstoque(),
                jdbc.buscar(mouse).orElseThrow().getQuantidadeEmEstoque());

        try {
            pedidos.finalizarPedido("ERRO-" + codigo, cpf, Map.of(teclado, 99), new Pix(cem, "DEMO"));
        } catch (EstoqueInsuficienteException erro) {
            System.out.println("Erro tratado: " + erro.getMessage());
        }
    }
}
