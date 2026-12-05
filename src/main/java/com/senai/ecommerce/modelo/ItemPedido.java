package com.senai.ecommerce.modelo;

import java.math.BigDecimal;

import jakarta.persistence.*;
import com.senai.ecommerce.util.PedidoUtils;
import com.senai.ecommerce.util.Validador;

@Entity
@Table(name = "itens_pedido")
@org.hibernate.annotations.Check(constraints = "quantidade > 0 AND preco_praticado >= 0")
public class ItemPedido {
    @Id
    @GeneratedValue
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "produto_codigo")
    private Produto produto;
    private int quantidade;
    @Column(precision = 19, scale = 2, nullable = false)
    private BigDecimal precoPraticado;

    // Construtor que utiliza os métodos set para inicializar os atributos
    protected ItemPedido() {}

    public ItemPedido(Produto produto, int quantidade, double precoPraticado) {
        this(produto, quantidade, PedidoUtils.decimal(precoPraticado));
    }

    public ItemPedido(Produto produto, int quantidade, BigDecimal precoPraticado) {
        setProduto(produto);
        setQuantidade(quantidade);
        setPrecoPraticado(precoPraticado);
    }

    public Produto getProduto() {
        return produto;
    }

    public void setProduto(Produto produto) {
        Validador.exigirNaoNulo(produto, "O produto não pode ser nulo.");
        this.produto = produto;
    }

    public int getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(int quantidade) {
        Validador.exigirPositivo(quantidade, "A quantidade deve ser maior que zero.");
        this.quantidade = quantidade;
    }

    public BigDecimal getPrecoPraticado() {
        return precoPraticado;
    }

    public void setPrecoPraticado(double precoPraticado) {
        setPrecoPraticado(PedidoUtils.decimal(precoPraticado));
    }

    public void setPrecoPraticado(BigDecimal precoPraticado) {
        if (precoPraticado == null || precoPraticado.signum() < 0) {
            throw new IllegalArgumentException("O preço praticado não pode ser negativo.");
        }
        this.precoPraticado = PedidoUtils.moeda(precoPraticado);
    }

    public BigDecimal calcularSubtotal() {
        return precoPraticado.multiply(BigDecimal.valueOf(quantidade));
    }
}
