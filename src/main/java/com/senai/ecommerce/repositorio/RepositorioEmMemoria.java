package com.senai.ecommerce.repositorio;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;

import com.senai.ecommerce.util.Validador;

/**
 * Repositório guardado em um {@link LinkedHashMap} (mantém a ordem de
 * cadastro). Uma única classe genérica serve para produto, cliente e
 * pedido: basta dizer, no construtor, qual atributo é o identificador.
 *
 * <pre>
 * Repositorio&lt;Produto, String&gt; produtos = new RepositorioEmMemoria&lt;&gt;(Produto::getCodigo);
 * </pre>
 */
public class RepositorioEmMemoria<T, ID> implements Repositorio<T, ID> {

    private final Map<ID, T> registros = new LinkedHashMap<>();
    private final Function<T, ID> extratorDeId;

    public RepositorioEmMemoria(Function<T, ID> extratorDeId) {
        Validador.exigirNaoNulo(extratorDeId, "É preciso informar como obter o identificador");
        this.extratorDeId = extratorDeId;
    }

    @Override
    public void salvar(T registro) {
        Validador.exigirNaoNulo(registro, "Registro não pode ser nulo");
        registros.put(idDe(registro), registro);
    }

    @Override
    public Optional<T> buscarPorId(ID id) {
        return Optional.ofNullable(registros.get(id));
    }

    @Override
    public List<T> listarTodos() {
        // cópia: quem recebe a lista não consegue mexer no repositório por fora
        return List.copyOf(new ArrayList<>(registros.values()));
    }

    @Override
    public boolean existe(ID id) {
        return registros.containsKey(id);
    }

    @Override
    public boolean atualizar(T registro) {
        Validador.exigirNaoNulo(registro, "Registro não pode ser nulo");
        ID id = idDe(registro);
        if (!registros.containsKey(id)) {
            return false;
        }
        registros.put(id, registro);
        return true;
    }

    @Override
    public boolean remover(ID id) {
        return registros.remove(id) != null;
    }

    @Override
    public int contar() {
        return registros.size();
    }

    private ID idDe(T registro) {
        ID id = extratorDeId.apply(registro);
        Validador.exigirNaoNulo(id, "Registro sem identificador");
        return id;
    }
}
