package com.senai.ecommerce.servico;

import org.springframework.transaction.annotation.Transactional;
import java.util.List;

import com.senai.ecommerce.excecao.ExclusaoNaoPermitidaException;
import com.senai.ecommerce.excecao.RegistroDuplicadoException;
import com.senai.ecommerce.excecao.RegistroNaoEncontradoException;
import com.senai.ecommerce.modelo.Cliente;
import com.senai.ecommerce.modelo.Endereco;
import com.senai.ecommerce.modelo.Pedido;
import com.senai.ecommerce.repositorio.Repositorio;
import com.senai.ecommerce.util.Validador;

/**
 * Aula 13: CRUD de cliente, identificado pelo CPF.
 *
 * Política de exclusão: RESTRICT. Cliente com pedidos não pode ser
 * excluído — o pedido é registro fiscal e histórico e precisa continuar
 * sabendo quem comprou.
 */
@Transactional(rollbackFor = Exception.class)
public class ClienteServico {
    private static final String TIPO = "Cliente";

    private final Repositorio<Cliente, String> clientes;
    private final Repositorio<Pedido, String> pedidos;

    public ClienteServico(Repositorio<Cliente, String> clientes, Repositorio<Pedido, String> pedidos) {
        Validador.exigirNaoNulo(clientes, "Repositório de clientes é obrigatório");
        Validador.exigirNaoNulo(pedidos, "Repositório de pedidos é obrigatório");
        this.clientes = clientes;
        this.pedidos = pedidos;
    }

    // ===== Create =====
    public Cliente cadastrar(Cliente cliente) throws RegistroDuplicadoException {
        Validador.exigirNaoNulo(cliente, "Cliente é obrigatório");
        if (clientes.existe(cliente.getCpf())) {
            throw new RegistroDuplicadoException(TIPO, cliente.getCpf());
        }
        clientes.salvar(cliente);
        return cliente;
    }

    // ===== Read =====
    public Cliente buscar(String cpf) throws RegistroNaoEncontradoException {
        Validador.exigirNaoVazio(cpf, "CPF é obrigatório");
        return clientes.buscarPorId(cpf)
                .orElseThrow(() -> new RegistroNaoEncontradoException(TIPO, cpf));
    }

    public List<Cliente> listarTodos() {
        return clientes.listarTodos();
    }

    // ===== Update =====
    // o CPF é o identificador e não muda; os demais dados podem ser alterados
    public Cliente atualizar(String cpf, String nome, String email, String telefone, Endereco endereco)
            throws RegistroNaoEncontradoException {
        Cliente cliente = buscar(cpf);
        cliente.setNome(nome);
        cliente.setEmail(email);
        cliente.setTelefone(telefone);
        cliente.setEndereco(endereco);
        if (!clientes.atualizar(cliente)) {
            throw new RegistroNaoEncontradoException(TIPO, cpf);
        }
        return cliente;
    }

    // ===== Delete =====
    public void excluir(String cpf) throws RegistroNaoEncontradoException, ExclusaoNaoPermitidaException {
        buscar(cpf);
        long quantidadeDePedidos = pedidos.listarTodos().stream()
                .filter(p -> p.getCliente().getCpf().equals(cpf))
                .count();
        if (quantidadeDePedidos > 0) {
            throw new ExclusaoNaoPermitidaException(TIPO, cpf,
                    "possui " + quantidadeDePedidos + " pedido(s) registrado(s)");
        }
        if (!clientes.remover(cpf)) {
            throw new RegistroNaoEncontradoException(TIPO, cpf);
        }
    }
}
