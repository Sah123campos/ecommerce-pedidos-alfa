package com.senai.ecommerce.repositorio;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.senai.ecommerce.modelo.Produto;

@DisplayName("RepositorioEmMemoria")
class RepositorioEmMemoriaTest {

    private Repositorio<Produto, String> repositorio;
    private Produto mouse;

    @BeforeEach
    void prepararCenario() {
        repositorio = new RepositorioEmMemoria<>(Produto::getCodigo);
        mouse = new Produto("MS-01", "Mouse", 50.00, 10);
    }

    @Test
    @DisplayName("Deve salvar e buscar pelo identificador")
    void deveSalvarEBuscar() {
        repositorio.salvar(mouse);

        assertAll(
                () -> assertSame(mouse, repositorio.buscarPorId("MS-01").orElseThrow()),
                () -> assertTrue(repositorio.existe("MS-01")),
                () -> assertEquals(1, repositorio.contar()));
    }

    @Test
    @DisplayName("Deve devolver vazio ao buscar identificador inexistente")
    void deveDevolverVazioQuandoNaoExiste() {
        assertTrue(repositorio.buscarPorId("XX").isEmpty());
    }

    @Test
    @DisplayName("Deve listar na ordem de cadastro e não deixar alterar a lista por fora")
    void deveListarNaOrdemDeCadastro() {
        Produto teclado = new Produto("TC-01", "Teclado", 90.00, 5);
        repositorio.salvar(mouse);
        repositorio.salvar(teclado);

        List<Produto> todos = repositorio.listarTodos();

        assertAll(
                () -> assertEquals(List.of(mouse, teclado), todos),
                () -> assertThrows(UnsupportedOperationException.class, () -> todos.add(mouse)));
    }

    @Test
    @DisplayName("Atualizar devolve false quando o registro não existe")
    void atualizarDevolveFalseQuandoNaoExiste() {
        assertFalse(repositorio.atualizar(mouse));
    }

    @Test
    @DisplayName("Atualizar devolve true quando o registro existe")
    void atualizarDevolveTrueQuandoExiste() {
        repositorio.salvar(mouse);
        assertTrue(repositorio.atualizar(mouse));
    }

    @Test
    @DisplayName("Remover devolve true uma vez e false depois")
    void removerDevolveResultadoVerificavel() {
        repositorio.salvar(mouse);

        assertAll(
                () -> assertTrue(repositorio.remover("MS-01")),
                () -> assertFalse(repositorio.remover("MS-01")),
                () -> assertEquals(0, repositorio.contar()));
    }

    @Test
    @DisplayName("Deve recusar registro nulo")
    void deveRecusarRegistroNulo() {
        assertThrows(IllegalArgumentException.class, () -> repositorio.salvar(null));
    }
}
