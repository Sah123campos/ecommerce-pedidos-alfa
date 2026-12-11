package com.senai.ecommerce.api;

import com.senai.ecommerce.modelo.*;
import com.senai.ecommerce.repositorio.*;
import com.senai.ecommerce.servico.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class Configuracao {
    @Bean
    Repositorio<Produto, String> produtos(ProdutoJpa dados) {
        return new RepositorioJpa<>(dados, Produto::getCodigo);
    }

    @Bean
    Repositorio<Cliente, String> clientes(ClienteJpa dados) {
        return new RepositorioJpa<>(dados, Cliente::getCpf);
    }

    @Bean
    Repositorio<Pedido, String> pedidos(PedidoJpa dados) {
        return new RepositorioJpa<>(dados, Pedido::getNumero);
    }

    @Bean
    ProdutoServico produtoServico(Repositorio<Produto, String> produtos, Repositorio<Pedido, String> pedidos) {
        return new ProdutoServico(produtos, pedidos);
    }

    @Bean
    ClienteServico clienteServico(Repositorio<Cliente, String> clientes, Repositorio<Pedido, String> pedidos) {
        return new ClienteServico(clientes, pedidos);
    }

    @Bean
    PedidoServico pedidoServico(Repositorio<Pedido, String> pedidos, Repositorio<Produto, String> produtos,
            Repositorio<Cliente, String> clientes) {
        return new PedidoServico(pedidos, produtos, clientes);
    }

    @Bean
    Object travaApi() { return new Object(); }

    @Bean
    WebMvcConfigurer cors() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/produtos/**")
                        .allowedOrigins("http://localhost:5173", "https://sah123campos.github.io")
                        .allowedMethods("GET");
            }
        };
    }
}
