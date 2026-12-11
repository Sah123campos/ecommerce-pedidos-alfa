package com.senai.ecommerce.repositorio;

import java.util.List;
import java.util.Optional;
import java.util.function.Function;

import org.springframework.data.jpa.repository.JpaRepository;

public class RepositorioJpa<T> implements Repositorio<T, String> {
    private final JpaRepository<T, String> dados;
    private final Function<T, String> id;

    public RepositorioJpa(JpaRepository<T, String> dados, Function<T, String> id) {
        this.dados = dados;
        this.id = id;
    }

    @Override
    public void salvar(T registro) { dados.save(registro); }

    @Override
    public Optional<T> buscarPorId(String chave) { return dados.findById(chave); }

    @Override
    public List<T> listarTodos() { return dados.findAll(); }

    @Override
    public boolean existe(String chave) { return dados.existsById(chave); }

    @Override
    public boolean atualizar(T registro) {
        if (!existe(id.apply(registro))) return false;
        dados.save(registro);
        return true;
    }

    @Override
    public boolean remover(String chave) {
        var registro = dados.findById(chave);
        if (registro.isEmpty()) return false;
        dados.delete(registro.get());
        return true;
    }

    @Override
    public int contar() { return Math.toIntExact(dados.count()); }
}
