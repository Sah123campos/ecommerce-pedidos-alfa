package com.senai.ecommerce.servico;

import org.springframework.transaction.annotation.Transactional;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.senai.ecommerce.excecao.ECommerceException;
import com.senai.ecommerce.excecao.EstoqueInsuficienteException;
import com.senai.ecommerce.excecao.ExclusaoNaoPermitidaException;
import com.senai.ecommerce.excecao.PagamentoRecusadoException;
import com.senai.ecommerce.excecao.PedidoInvalidoException;
import com.senai.ecommerce.excecao.RegistroDuplicadoException;
import com.senai.ecommerce.excecao.RegistroNaoEncontradoException;
import com.senai.ecommerce.modelo.Cliente;
import com.senai.ecommerce.modelo.Pedido;
import com.senai.ecommerce.modelo.Produto;
import com.senai.ecommerce.modelo.SituacaoDoPedido;
import com.senai.ecommerce.modelo.pagamento.ProcessadorPagamento;
import com.senai.ecommerce.repositorio.Repositorio;
import com.senai.ecommerce.util.Validador;

/**
 * Aula 13: CRUD de pedido e de seus itens, e a finalização transacional.
 *
 * Políticas de exclusão:
 * - pedido ABERTO → pode ser excluído; os itens vão junto (CASCADE, porque
 *   o item não existe sem o pedido) e o estoque é devolvido;
 * - pedido PAGO ou CANCELADO → não se exclui (RESTRICT): é registro fiscal.
 *   Pedido pago se cancela com {@link #cancelar(String)}.
 */
@Transactional(rollbackFor = Exception.class)
public class PedidoServico {
    private static final String TIPO = "Pedido";

    private final Repositorio<Pedido, String> pedidos;
    private final Repositorio<Produto, String> produtos;
    private final Repositorio<Cliente, String> clientes;

    public PedidoServico(Repositorio<Pedido, String> pedidos, Repositorio<Produto, String> produtos,
            Repositorio<Cliente, String> clientes) {
        Validador.exigirNaoNulo(pedidos, "Repositório de pedidos é obrigatório");
        Validador.exigirNaoNulo(produtos, "Repositório de produtos é obrigatório");
        Validador.exigirNaoNulo(clientes, "Repositório de clientes é obrigatório");
        this.pedidos = pedidos;
        this.produtos = produtos;
        this.clientes = clientes;
    }

    // ===== Create =====
    public Pedido criar(String numero, String cpfCliente)
            throws RegistroDuplicadoException, RegistroNaoEncontradoException {
        Validador.exigirNaoVazio(numero, "Número do pedido é obrigatório");
        if (pedidos.existe(numero)) {
            throw new RegistroDuplicadoException(TIPO, numero);
        }
        Pedido pedido = new Pedido(numero, buscarCliente(cpfCliente));
        pedidos.salvar(pedido);
        return pedido;
    }

    /**
     * Finaliza um pedido inteiro como uma transação: cria o pedido, adiciona
     * todos os itens (baixando o estoque) e cobra o pagamento. Se qualquer
     * passo falhar — produto inexistente, estoque insuficiente, pagamento
     * recusado — o estoque de todos os produtos volta ao que era e o pedido
     * não é gravado. Ou acontece tudo, ou não acontece nada.
     *
     * @param itens código do produto → quantidade, na ordem desejada
     */
    public Pedido finalizarPedido(String numero, String cpfCliente, Map<String, Integer> itens,
            ProcessadorPagamento processador) throws ECommerceException {
        Validador.exigirNaoVazio(numero, "Número do pedido é obrigatório");
        Validador.exigirNaoNulo(itens, "Itens do pedido são obrigatórios");
        if (pedidos.existe(numero)) {
            throw new RegistroDuplicadoException(TIPO, numero);
        }
        Cliente cliente = buscarCliente(cpfCliente);

        // "início da transação": guarda o estoque de cada produto envolvido
        Map<Produto, Integer> estoqueAntes = new LinkedHashMap<>();
        for (String codigo : itens.keySet()) {
            Produto produto = buscarProduto(codigo);
            estoqueAntes.put(produto, produto.getQuantidadeEmEstoque());
        }

        try {
            Pedido pedido = new Pedido(numero, cliente);
            for (Map.Entry<String, Integer> item : itens.entrySet()) {
                Produto produto = buscarProduto(item.getKey());
                exigirAtivo(numero, produto);
                pedido.adicionarItem(produto, item.getValue());
            }
            pedido.pagar(processador);
            pedidos.salvar(pedido); // "commit"
            return pedido;
        } catch (ECommerceException | RuntimeException e) {
            // "rollback": desfaz toda baixa de estoque feita até aqui
            for (Map.Entry<Produto, Integer> antes : estoqueAntes.entrySet()) {
                antes.getKey().setQuantidadeEmEstoque(antes.getValue());
            }
            throw e;
        }
    }

    // ===== Read =====
    public Pedido buscar(String numero) throws RegistroNaoEncontradoException {
        Validador.exigirNaoVazio(numero, "Número do pedido é obrigatório");
        return pedidos.buscarPorId(numero)
                .orElseThrow(() -> new RegistroNaoEncontradoException(TIPO, numero));
    }

    public List<Pedido> listarTodos() {
        return pedidos.listarTodos();
    }

    public List<Pedido> listarPorCliente(String cpf) {
        return pedidos.listarTodos().stream()
                .filter(p -> p.getCliente().getCpf().equals(cpf))
                .toList();
    }

    // ===== Update (inclui o CRUD de ItemPedido) =====
    public Pedido adicionarItem(String numero, String codigoProduto, int quantidade)
            throws RegistroNaoEncontradoException, EstoqueInsuficienteException, PedidoInvalidoException {
        Pedido pedido = buscar(numero);
        Produto produto = buscarProduto(codigoProduto);
        exigirAtivo(numero, produto);
        pedido.adicionarItem(produto, quantidade);
        confirmarAtualizacao(pedido);
        return pedido;
    }

    public Pedido removerItem(String numero, String codigoProduto)
            throws RegistroNaoEncontradoException, PedidoInvalidoException {
        Pedido pedido = buscar(numero);
        if (!pedido.removerItem(codigoProduto)) {
            throw new RegistroNaoEncontradoException("Item do produto " + codigoProduto + " no pedido", numero);
        }
        confirmarAtualizacao(pedido);
        return pedido;
    }

    public Pedido pagar(String numero, ProcessadorPagamento processador)
            throws RegistroNaoEncontradoException, PedidoInvalidoException, PagamentoRecusadoException {
        Pedido pedido = buscar(numero);
        pedido.pagar(processador);
        confirmarAtualizacao(pedido);
        return pedido;
    }

    public Pedido cancelar(String numero) throws RegistroNaoEncontradoException, PedidoInvalidoException {
        Pedido pedido = buscar(numero);
        pedido.cancelar();
        confirmarAtualizacao(pedido);
        return pedido;
    }

    // ===== Delete =====
    public void excluir(String numero)
            throws RegistroNaoEncontradoException, ExclusaoNaoPermitidaException, PedidoInvalidoException {
        Pedido pedido = buscar(numero);
        if (pedido.getSituacao() == SituacaoDoPedido.PAGO) {
            throw new ExclusaoNaoPermitidaException(TIPO, numero,
                    "pedido pago é registro fiscal; use o cancelamento");
        }
        if (pedido.getSituacao() == SituacaoDoPedido.CANCELADO) {
            throw new ExclusaoNaoPermitidaException(TIPO, numero,
                    "pedido cancelado permanece no histórico");
        }
        pedido.removerTodosOsItens(); // CASCADE: itens saem junto, estoque volta
        if (!pedidos.remover(numero)) {
            throw new RegistroNaoEncontradoException(TIPO, numero);
        }
    }

    private Cliente buscarCliente(String cpf) throws RegistroNaoEncontradoException {
        Validador.exigirNaoVazio(cpf, "CPF do cliente é obrigatório");
        return clientes.buscarPorId(cpf)
                .orElseThrow(() -> new RegistroNaoEncontradoException("Cliente", cpf));
    }

    private Produto buscarProduto(String codigo) throws RegistroNaoEncontradoException {
        Validador.exigirNaoVazio(codigo, "Código do produto é obrigatório");
        return produtos.buscarPorId(codigo)
                .orElseThrow(() -> new RegistroNaoEncontradoException("Produto", codigo));
    }

    private void exigirAtivo(String numero, Produto produto) throws PedidoInvalidoException {
        if (!produto.isAtivo()) {
            throw new PedidoInvalidoException(numero, "produto " + produto.getCodigo() + " está fora de linha");
        }
    }

    private void confirmarAtualizacao(Pedido pedido) throws RegistroNaoEncontradoException {
        if (!pedidos.atualizar(pedido)) {
            throw new RegistroNaoEncontradoException(TIPO, pedido.getNumero());
        }
    }
}
