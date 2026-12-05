package com.senai.ecommerce.servico;

import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import com.senai.ecommerce.util.PedidoUtils;
import java.util.List;

import com.senai.ecommerce.excecao.RegistroDuplicadoException;
import com.senai.ecommerce.excecao.RegistroNaoEncontradoException;
import com.senai.ecommerce.modelo.Pedido;
import com.senai.ecommerce.modelo.Produto;
import com.senai.ecommerce.repositorio.Repositorio;
import com.senai.ecommerce.util.Validador;

/**
 * Aula 13: CRUD de produto.
 *
 * Política de exclusão:
 * - produto que já aparece em algum pedido → exclusão lógica (soft delete):
 *   fica inativo, some das listagens de venda, mas os pedidos antigos
 *   continuam apontando para ele;
 * - produto que nunca foi vendido → exclusão física: não há quem dependa dele.
 */
@Transactional(rollbackFor = Exception.class)
public class ProdutoServico {
    private static final String TIPO = "Produto";

    private final Repositorio<Produto, String> produtos;
    private final Repositorio<Pedido, String> pedidos;

    public ProdutoServico(Repositorio<Produto, String> produtos, Repositorio<Pedido, String> pedidos) {
        Validador.exigirNaoNulo(produtos, "Repositório de produtos é obrigatório");
        Validador.exigirNaoNulo(pedidos, "Repositório de pedidos é obrigatório");
        this.produtos = produtos;
        this.pedidos = pedidos;
    }

    // ===== Create =====
    public Produto cadastrar(Produto produto) throws RegistroDuplicadoException {
        Validador.exigirNaoNulo(produto, "Produto é obrigatório");
        if (produtos.existe(produto.getCodigo())) {
            throw new RegistroDuplicadoException(TIPO, produto.getCodigo());
        }
        produtos.salvar(produto);
        return produto;
    }

    // ===== Read =====
    /** Busca pelo código, inclusive produto inativo (necessário para o histórico). */
    public Produto buscar(String codigo) throws RegistroNaoEncontradoException {
        Validador.exigirNaoVazio(codigo, "Código do produto é obrigatório");
        return produtos.buscarPorId(codigo)
                .orElseThrow(() -> new RegistroNaoEncontradoException(TIPO, codigo));
    }

    /** Catálogo de venda: só produtos ativos (soft delete filtrado). */
    public List<Produto> listarAtivos() {
        return produtos.listarTodos().stream().filter(Produto::isAtivo).toList();
    }

    public List<Produto> listarTodos() {
        return produtos.listarTodos();
    }

    // ===== Update =====
    public Produto atualizar(String codigo, String nome, String descricao, double preco)
            throws RegistroNaoEncontradoException {
        return atualizar(codigo, nome, descricao, PedidoUtils.decimal(preco));
    }

    public Produto atualizar(String codigo, String nome, String descricao, BigDecimal preco)
            throws RegistroNaoEncontradoException {
        Produto produto = buscar(codigo);
        produto.setNome(nome);
        produto.setDescricao(descricao);
        produto.setPreco(preco);
        confirmarAtualizacao(produto);
        return produto;
    }

    /** Atualização parcial: mexe só no estoque, sem reescrever o resto. */
    public Produto atualizarEstoque(String codigo, int novaQuantidade) throws RegistroNaoEncontradoException {
        Produto produto = buscar(codigo);
        produto.setQuantidadeEmEstoque(novaQuantidade);
        confirmarAtualizacao(produto);
        return produto;
    }

    public Produto ajustarEstoque(String codigo, int delta) throws RegistroNaoEncontradoException {
        if (delta == 0) throw new IllegalArgumentException("Informe uma quantidade diferente de zero");
        Produto produto = buscar(codigo);
        long saldo = (long) produto.getQuantidadeEmEstoque() + delta;
        if (saldo < 0 || saldo > Integer.MAX_VALUE) {
            throw new IllegalArgumentException("O ajuste deixaria o estoque fora do intervalo permitido");
        }
        produto.setQuantidadeEmEstoque((int) saldo);
        confirmarAtualizacao(produto);
        return produto;
    }

    public Produto reativar(String codigo) throws RegistroNaoEncontradoException {
        Produto produto = buscar(codigo);
        produto.setAtivo(true);
        confirmarAtualizacao(produto);
        return produto;
    }

    // ===== Delete =====
    /**
     * @return true se o produto foi apagado de vez; false se foi apenas
     *         desativado porque já constava em pedidos
     */
    public boolean excluir(String codigo) throws RegistroNaoEncontradoException {
        Produto produto = buscar(codigo);
        if (foiVendido(codigo)) {
            produto.setAtivo(false);
            confirmarAtualizacao(produto);
            return false;
        }
        if (!produtos.remover(codigo)) {
            throw new RegistroNaoEncontradoException(TIPO, codigo);
        }
        return true;
    }

    private boolean foiVendido(String codigo) {
        return pedidos.listarTodos().stream()
                .flatMap(p -> p.getItens().stream())
                .anyMatch(item -> item.getProduto().getCodigo().equals(codigo));
    }

    // retorno verificado: atualizar devolvendo false nunca passa em silêncio
    private void confirmarAtualizacao(Produto produto) throws RegistroNaoEncontradoException {
        if (!produtos.atualizar(produto)) {
            throw new RegistroNaoEncontradoException(TIPO, produto.getCodigo());
        }
    }
}
