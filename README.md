# Sistema de Gestão de Pedidos — E-commerce

> Atividade desafiadora Unidade Curricular **Desenvolvimento Back-end**
> Curso Superior de Tecnologia em Análise e Desenvolvimento de Sistemas — Turma CSTADS601

## Equipe / Squad

| Nome | Papel na Aula 01 |
|---|---|
| Samuel Santana Pereira Campos | Responsável do dia |
| Rafael Paiutto da Silva | |

## Descrição do desafio

Este projeto consiste no desenvolvimento de um sistema completo de gestão de pedidos para um
e-commerce, contemplando o cadastro e o gerenciamento de produtos, clientes, pedidos e
processamento de pagamentos (cartão, boleto, Pix) de forma organizada e eficiente.

## Funcionalidades previstas

- [x] Cadastro e gerenciamento de produtos (CRUD com exclusão lógica)
- [x] Cadastro e gerenciamento de clientes (CRUD)
- [x] Criação e gerenciamento de pedidos (CRUD, cancelamento e finalização transacional)
- [x] Processamento de pagamentos (cartão, boleto, Pix, dinheiro)
- [x] Testes automatizados (unitários e de integração)
- [ ] Pipeline de CI/CD
- [ ] API REST para consumo por um front-end

## Tecnologias

- Java 17
- Maven
- Git / GitHub
- JUnit 5 (testes unitários e de integração)
- Mockito (dublês de teste)
- JaCoCo (cobertura de testes, mínimo de 70%)
- _(próximas aulas: Spring Boot, API REST, GitHub Actions)_

## Estrutura de pastas

```
ecommerce-pedidos-alfa/
├── src/
│   ├── main/java/com/senai/ecommerce/
│   │   ├── Aplicacao.java
│   │   ├── excecao/        # exceções de negócio (ECommerceException e filhas)
│   │   ├── modelo/         # Produto, Cliente, Endereco, Pedido, ItemPedido, SituacaoDoPedido
│   │   │   └── pagamento/  # ProcessadorPagamento, Pix, Boleto, CartaoCredito, Dinheiro
│   │   ├── repositorio/    # Repositorio<T, ID> e RepositorioEmMemoria
│   │   ├── servico/        # ProdutoServico, ClienteServico, PedidoServico (CRUD)
│   │   └── util/           # Validador
│   └── test/java/com/senai/ecommerce/
│       ├── excecao/  integracao/  modelo/  repositorio/  servico/  util/
├── docs/                   # documentos de cada aula (testes, exceções, cobertura, exclusão)
├── pom.xml
├── README.md
└── .gitignore
```

## Como rodar o projeto

```bash
mvn compile
mvn exec:java -Dexec.mainClass="com.senai.ecommerce.Aplicacao"
mvn test
mvn verify   # testes + relatório de cobertura em target/site/jacoco/index.html
```

## Roadmap do projeto (por aula)

| Aula | Entrega | Situação |
|---|---|---|
| 01 | Repositório criado, estruturado, com README e commit inicial | ✅ |
| 02 | Fluxo de branches e primeiro Pull Request revisado | ✅ |
| 03 | Classe utilitária (Utils) do domínio | ✅ |
| 04 | Classes de domínio inicial (Produto, Cliente, Pedido, ItemPedido) | ✅ |
| 05 | Encapsulamento e abstração aplicados | ✅ |
| 06 | Hierarquia de formas de pagamento (herança) | ✅ |
| 07 | Relacionamentos entre classes do domínio | ✅ |
| 08 | Módulo de pagamento polimórfico | ✅ |
| 09 | Tratamento de exceções | ✅ |
| 10 | Suíte de testes unitários | ✅ |
| 11 | Suíte de testes de integração + relatório de cobertura | ✅ |
| 12 | Persistência: Create e Read (em memória, via `Repositorio`) | ✅ |
| 13 | Persistência: Update, Delete, políticas de exclusão e padrão Repository | ✅ |
| 14 | Migração para Spring Boot | ⏳ |
| 15 | API REST + pipeline CI/CD | ⏳ |
| 16 | Entrega final, documentação e apresentação | ⏳ |

Documentação das entregas em `docs/`: testes funcionais (aula 08), mapa de exceções (09),
plano de testes (10), relatório de cobertura (11) e política de exclusão (13).

## Combinado da equipe (ética e convivência)

1. _(regra 1 definida pela equipe)_
2. _(regra 2 definida pela equipe)_
3. _(regra 3 definida pela equipe)_

## Licença

Projeto acadêmico — Faculdade de Tecnologia SENAI "Antonio Adolpho Lobbe".
