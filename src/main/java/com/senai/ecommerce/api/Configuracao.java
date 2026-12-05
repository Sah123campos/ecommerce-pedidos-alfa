package com.senai.ecommerce.api;
import com.senai.ecommerce.modelo.*;
import com.senai.ecommerce.repositorio.*;
import com.senai.ecommerce.servico.*;
import org.springframework.context.annotation.*;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
public class Configuracao {
 @Bean Repositorio<Produto,String> produtos(){return new RepositorioEmMemoria<>(Produto::getCodigo);}
 @Bean Repositorio<Cliente,String> clientes(){return new RepositorioEmMemoria<>(Cliente::getCpf);}
 @Bean Repositorio<Pedido,String> pedidos(){return new RepositorioEmMemoria<>(Pedido::getNumero);}
 @Bean ProdutoServico produtoServico(Repositorio<Produto,String> p,Repositorio<Pedido,String> o){return new ProdutoServico(p,o);}
 @Bean ClienteServico clienteServico(Repositorio<Cliente,String> c,Repositorio<Pedido,String> o){return new ClienteServico(c,o);}
 @Bean PedidoServico pedidoServico(Repositorio<Pedido,String> o,Repositorio<Produto,String> p,Repositorio<Cliente,String> c){return new PedidoServico(o,p,c);}
 @Bean Object travaApi(){return new Object();}
 @Bean WebMvcConfigurer cors(){return new WebMvcConfigurer(){public void addCorsMappings(CorsRegistry registry){registry.addMapping("/produtos/**").allowedOrigins("http://localhost:5173","https://sah123campos.github.io").allowedMethods("GET");}};}
}