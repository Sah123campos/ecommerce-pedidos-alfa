package com.senai.ecommerce.repositorio;

import com.senai.ecommerce.modelo.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoJpa extends JpaRepository<Pedido, String> {}
