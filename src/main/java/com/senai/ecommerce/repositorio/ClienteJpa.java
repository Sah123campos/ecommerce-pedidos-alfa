package com.senai.ecommerce.repositorio;

import com.senai.ecommerce.modelo.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteJpa extends JpaRepository<Cliente, String> {}
