package com.senai.ecommerce.repositorio;

import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

import com.senai.ecommerce.modelo.Produto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** CRUD JDBC do catálogo, usado no roteiro das aulas 12–13. */
@Repository
public class CatalogoJdbc {
    private final JdbcTemplate jdbc;

    public CatalogoJdbc(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void salvar(Produto produto) {
        jdbc.update(connection -> {
            var sql = connection.prepareStatement("""
                    INSERT INTO produtos
                        (nome, descricao, preco, quantidade_em_estoque, ativo, codigo, versao)
                    VALUES (?, ?, ?, ?, ?, ?, 0)
                    """);
            preencher(sql, produto);
            return sql;
        });
    }

    public Optional<Produto> buscar(String codigo) {
        return jdbc.query(connection -> {
            var sql = connection.prepareStatement("""
                    SELECT codigo, nome, descricao, preco, quantidade_em_estoque, ativo
                    FROM produtos WHERE codigo = ?
                    """);
            sql.setString(1, codigo);
            return sql;
        }, (rs, linha) -> {
            var produto = new Produto(rs.getString("codigo"), rs.getString("nome"),
                    rs.getBigDecimal("preco"), rs.getInt("quantidade_em_estoque"));
            produto.setDescricao(rs.getString("descricao"));
            produto.setAtivo(rs.getBoolean("ativo"));
            return produto;
        }).stream().findFirst();
    }

    public boolean atualizar(Produto produto) {
        return jdbc.update(connection -> {
            var sql = connection.prepareStatement("""
                    UPDATE produtos
                    SET nome = ?, descricao = ?, preco = ?, quantidade_em_estoque = ?,
                        ativo = ?, versao = versao + 1
                    WHERE codigo = ?
                    """);
            preencher(sql, produto);
            return sql;
        }) > 0;
    }

    public boolean excluir(String codigo) {
        return jdbc.update(connection -> {
            var sql = connection.prepareStatement("DELETE FROM produtos WHERE codigo = ?");
            sql.setString(1, codigo);
            return sql;
        }) > 0;
    }

    public List<String> itensDoPedido(String numero) {
        return jdbc.query(connection -> {
            var sql = connection.prepareStatement("""
                    SELECT produto_codigo, quantidade, preco_praticado
                    FROM itens_pedido WHERE pedido_numero = ? ORDER BY posicao
                    """);
            sql.setString(1, numero);
            return sql;
        }, (rs, linha) -> "%s × %s a R$ %s".formatted(
                rs.getInt("quantidade"), rs.getString("produto_codigo"), rs.getBigDecimal("preco_praticado")));
    }

    private static void preencher(PreparedStatement sql, Produto produto) throws SQLException {
        sql.setString(1, produto.getNome());
        sql.setString(2, produto.getDescricao());
        sql.setBigDecimal(3, produto.getPreco());
        sql.setInt(4, produto.getQuantidadeEmEstoque());
        sql.setBoolean(5, produto.isAtivo());
        sql.setString(6, produto.getCodigo());
    }
}
