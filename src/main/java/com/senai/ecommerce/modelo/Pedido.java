package com.senai.ecommerce.modelo;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

import com.senai.ecommerce.excecao.EstoqueInsuficienteException;
import com.senai.ecommerce.excecao.PagamentoRecusadoException;
import com.senai.ecommerce.excecao.PedidoInvalidoException;
import com.senai.ecommerce.modelo.pagamento.ProcessadorPagamento;
import com.senai.ecommerce.util.Validador;

@Entity
@Table(name = "pedidos")
public class Pedido {
    @Id
    private String numero;
    @Version
    private Long versao;
    @ManyToOne(optional = false)
    @JoinColumn(name = "cliente_cpf")
    private Cliente cliente; // associação 1 para 1, obrigatória
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "pedido_numero")
    @OrderColumn(name = "posicao")
    private List<ItemPedido> itens = new ArrayList<>(); // composição: o pedido é dono dos itens
    @Transient
    private ProcessadorPagamento formaPagamento; // associação 0..1 — só o contrato, nunca uma classe concreta
    private String comprovante;
    private String descricaoPagamento;

    @Enumerated(EnumType.STRING)
    private SituacaoDoPedido situacao = SituacaoDoPedido.ABERTO;

    protected Pedido() {}

    public Pedido(String numero, Cliente cliente) {
        Validador.exigirNaoNulo(cliente, "Pedido exige um cliente");
        this.numero = numero;
        this.cliente = cliente;
    }

    public String getNumero() {
        return numero;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public SituacaoDoPedido getSituacao() {
        return situacao;
    }

    /**
     * Versão completa: contém toda a lógica e validação.
     *
     * {@code produto == null} e {@code quantidade <= 0} são defeito de
     * quem chamou — unchecked. Estoque insuficiente é situação de
     * negócio prevista — checked, propagada de {@link Produto#baixarEstoque}.
     * Alterar um pedido já pago também é checked: quem chamou pode
     * reagir (abrir um pedido novo, por exemplo).
     */
    public void adicionarItem(Produto produto, int quantidade)
            throws EstoqueInsuficienteException, PedidoInvalidoException {
        Validador.exigirNaoNulo(produto, "Produto é obrigatório");
        exigirAberto("não é possível alterar um pedido já pago");
        produto.baixarEstoque(quantidade); // pode lançar EstoqueInsuficienteException
        itens.add(new ItemPedido(produto, quantidade, produto.getPreco()));
    }

    // sobrecarga (polimorfismo estático): conveniência para o caso mais comum —
    // delega para a versão completa, nunca duplica a regra nem o throws
    public void adicionarItem(Produto produto) throws EstoqueInsuficienteException, PedidoInvalidoException {
        adicionarItem(produto, 1);
    }

    /**
     * Aula 13 (Delete de ItemPedido): tira do pedido o item do produto
     * informado e devolve a quantidade ao estoque. Só vale para pedido ABERTO.
     *
     * @return false se o pedido não tinha item desse produto
     */
    public boolean removerItem(String codigoProduto) throws PedidoInvalidoException {
        Validador.exigirNaoVazio(codigoProduto, "Código do produto é obrigatório");
        exigirAberto("não é possível alterar um pedido já pago");
        Iterator<ItemPedido> it = itens.iterator();
        while (it.hasNext()) {
            ItemPedido item = it.next();
            if (item.getProduto().getCodigo().equals(codigoProduto)) {
                item.getProduto().reporEstoque(item.getQuantidade());
                it.remove();
                return true;
            }
        }
        return false;
    }

    /**
     * Aula 13 (Delete em cascata): remove todos os itens devolvendo o
     * estoque. É o que acontece com os itens quando um pedido ABERTO é
     * excluído — o item não existe sem o pedido (composição).
     */
    public void removerTodosOsItens() throws PedidoInvalidoException {
        exigirAberto("não é possível alterar um pedido já pago");
        for (ItemPedido item : itens) {
            item.getProduto().reporEstoque(item.getQuantidade());
        }
        itens.clear();
    }

    /**
     * Aula 13: pedido não se exclui depois de pago — cancela-se. O estoque
     * volta para a prateleira e o pedido fica no histórico como CANCELADO.
     */
    public void cancelar() throws PedidoInvalidoException {
        if (situacao == SituacaoDoPedido.CANCELADO) {
            throw new PedidoInvalidoException(numero, "pedido já está cancelado");
        }
        for (ItemPedido item : itens) {
            item.getProduto().reporEstoque(item.getQuantidade());
        }
        this.situacao = SituacaoDoPedido.CANCELADO;
    }

    private void exigirAberto(String mensagemSePago) throws PedidoInvalidoException {
        if (situacao == SituacaoDoPedido.PAGO) {
            throw new PedidoInvalidoException(numero, mensagemSePago);
        }
        if (situacao == SituacaoDoPedido.CANCELADO) {
            throw new PedidoInvalidoException(numero, "não é possível alterar um pedido cancelado");
        }
    }

    public List<ItemPedido> getItens() {
        return Collections.unmodifiableList(itens);
    }

    /**
     * Paga o pedido usando qualquer forma que cumpra o contrato
     * {@link ProcessadorPagamento}. Nenhuma classe concreta é citada
     * aqui — e é por isso que este método não precisará mudar quando
     * surgir uma forma de pagamento nova (Aula 08).
     *
     * Pedido sem itens e pedido já pago são situações de negócio
     * previstas: {@link PedidoInvalidoException}, checked. Pagamento
     * não aprovado pelo processador também é previsto — vira
     * {@link PagamentoRecusadoException}, e a situação do pedido
     * permanece ABERTO, para que o cliente possa tentar outra forma.
     */
    public void pagar(ProcessadorPagamento processador) throws PedidoInvalidoException, PagamentoRecusadoException {
        Validador.exigirNaoNulo(processador, "Forma de pagamento é obrigatória");
        if (itens.isEmpty()) {
            throw new PedidoInvalidoException(numero, "pedido sem itens não pode ser pago");
        }
        if (situacao == SituacaoDoPedido.PAGO) {
            throw new PedidoInvalidoException(numero, "pedido já está pago");
        }
        if (situacao == SituacaoDoPedido.CANCELADO) {
            throw new PedidoInvalidoException(numero, "pedido cancelado não pode ser pago");
        }

        boolean aprovado = processador.processar(calcularValorTotal());
        if (!aprovado) {
            // situação permanece ABERTO: o cliente pode tentar outra forma de pagamento
            throw new PagamentoRecusadoException(processador.getDescricao(), "pagamento não aprovado no momento");
        }

        this.formaPagamento = processador;
        this.comprovante = processador.getComprovante();
        this.descricaoPagamento = processador.getDescricao();
        this.situacao = SituacaoDoPedido.PAGO;
    }

    public ProcessadorPagamento getFormaPagamento() {
        return formaPagamento;
    }

    public String getComprovante() {
        return comprovante;
    }

    public BigDecimal calcularValorTotal() {
        BigDecimal total = BigDecimal.ZERO;
        for (ItemPedido item : itens) {
            total = total.add(item.calcularSubtotal());
        }
        return total;
    }

    @Override
    public String toString() {
        String pagamento = descricaoPagamento == null ? "pendente" : descricaoPagamento;
        return "Pedido [numero=" + numero + ", cliente=" + cliente.getNome()
                + ", itens=" + itens.size() + ", total=R$ " + calcularValorTotal()
                + ", situacao=" + situacao + ", formaPagamento=" + pagamento + "]";
    }
}
