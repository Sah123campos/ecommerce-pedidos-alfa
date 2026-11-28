package com.senai.ecommerce.repositorio;

import java.util.List;
import java.util.Optional;

/**
 * Aulas 12 e 13: contrato do padrão Repository. Quem usa (os serviços)
 * conhece só esta interface, nunca onde os dados ficam guardados. Hoje a
 * implementação é em memória ({@link RepositorioEmMemoria}); trocar por
 * outra forma de guardar não muda nenhum serviço.
 *
 * @param <T>  tipo do registro guardado
 * @param <ID> tipo do identificador do registro
 */
public interface Repositorio<T, ID> {

    /** Create: guarda um registro novo. Não verifica duplicidade — isso é regra do serviço. */
    void salvar(T registro);

    /** Read: busca um registro pelo identificador. */
    Optional<T> buscarPorId(ID id);

    /** Read: todos os registros, na ordem em que foram cadastrados. */
    List<T> listarTodos();

    boolean existe(ID id);

    /** Update: substitui o registro de mesmo identificador. Devolve false se ele não existe. */
    boolean atualizar(T registro);

    /** Delete: remove pelo identificador. Devolve false se não havia nada para remover. */
    boolean remover(ID id);

    int contar();
}
