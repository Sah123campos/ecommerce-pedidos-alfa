package com.senai.ecommerce.repositorio;

import com.senai.ecommerce.modelo.Produto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProdutoJpa extends JpaRepository<Produto, String> {}
