# Sistema de Gestão de Pedidos — E-commerce

> Atividade desafiadora Unidade Curricular **Desenvolvimento Back-end**
> Curso Superior de Tecnologia em Análise e Desenvolvimento de Sistemas — Turma CSTADS601

## Equipe / Squad

| Nome | Papel demonstrado no projeto |
|---|---|
| Samuel Santana Pereira Campos | Responsável do dia na Aula 01 e responsável pela API REST e CI |
| Rafael Paiutto da Silva | Responsável pelos testes de integração e relatório de cobertura |

## Matriz de contribuições

| Integrante | Módulo | Evidência | O que demonstra |
|---|---|---|---|
| Samuel Campos | Spring Boot, API REST e CI Java | [b1bc006](https://github.com/Sah123campos/ecommerce-pedidos-alfa/commit/b1bc006) e [PR #2](https://github.com/Sah123campos/ecommerce-pedidos-alfa/pull/2) | Inicialização da API e fluxo de pedido |
| Rafael Paiutto | Integração, Mockito e JaCoCo | [3bcf43c](https://github.com/Sah123campos/ecommerce-pedidos-alfa/commit/3bcf43c) e [PR #1](https://github.com/Sah123campos/ecommerce-pedidos-alfa/pull/1) | Testes de integração e relatório de cobertura |

O histórico também registra a contribuição de João em [877b67e](https://github.com/Sah123campos/ecommerce-pedidos-alfa/commit/877b67e) no módulo de pagamentos e nos testes da Aula 10. Ele permanece creditado como autor desse commit. A matriz lista os dois integrantes que apresentam. Use `git shortlog -sne --no-merges` para ver as identidades consolidadas pelo `.mailmap`.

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
- [x] Pipeline de CI/CD
- [x] API REST para consumo por um front-end

## Tecnologias

- Java 17
- Maven
- Git / GitHub
- JUnit 5 (testes unitários e de integração)
- Mockito (dublês de teste)
- JaCoCo (cobertura de testes, mínimo de 70%)
- Spring Boot, Spring Data JPA, JDBC e GitHub Actions
- H2 em arquivo para a demonstração local, com suporte a uma conexão PostgreSQL configurada por ambiente

## Estrutura de pastas

```
ecommerce-pedidos-alfa/
├── src/
│   ├── main/java/com/senai/ecommerce/
│   │   ├── Aplicacao.java
│   │   ├── excecao/        # exceções de negócio (ECommerceException e filhas)
│   │   ├── modelo/         # Produto, Cliente, Endereco, Pedido, ItemPedido, SituacaoDoPedido
│   │   │   └── pagamento/  # ProcessadorPagamento, Pix, Boleto, CartaoCredito, Dinheiro
│   │   ├── repositorio/    # Contrato Repository, Spring Data JPA e JDBC
│   │   ├── servico/        # ProdutoServico, ClienteServico, PedidoServico (CRUD)
│   │   └── util/           # Validador e PedidoUtils
│   └── test/java/com/senai/ecommerce/
│       ├── excecao/  integracao/  modelo/  repositorio/  servico/  util/
├── docs/                   # documentos de cada aula (testes, exceções, cobertura, exclusão)
├── pom.xml
├── README.md
└── .gitignore
```

## Como rodar o projeto

Requer Java 17+ e Maven. A API inicializa com:

```bash
mvn spring-boot:run
```

Configure `DB_URL`, `DB_USER` e `DB_PASSWORD` para escolher o banco. Por padrão, o sistema usa H2 em `data/pedidos.mv.db`, com usuário local `sa` e senha vazia. O perfil `demo` cria dados fictícios e demonstra o pedido completo, a baixa no estoque e um erro tratado no console:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=demo
mvn clean verify
```

O relatório gerado fica em `target/site/jacoco/index.html`. Veja [API REST](docs/api-rest.md) e [roteiro de demonstração e consultas SQL](docs/demonstracao.md).

## Roadmap do projeto (por aula)

| Aula | Entrega | Situação |
|---|---|---|
| 01 | Repositório criado, estruturado, com README e commit inicial | ✅ |
| 02 | Fluxo de branches e Pull Requests; comprovar revisão na apresentação | Em acompanhamento |
| 03 | Classe utilitária (Utils) do domínio | ✅ |
| 04 | Classes de domínio inicial (Produto, Cliente, Pedido, ItemPedido) | ✅ |
| 05 | Encapsulamento e abstração aplicados | ✅ |
| 06 | Hierarquia de formas de pagamento (herança) | ✅ |
| 07 | Relacionamentos entre classes do domínio | ✅ |
| 08 | Módulo de pagamento polimórfico | ✅ |
| 09 | Tratamento de exceções | ✅ |
| 10 | Suíte de testes unitários | ✅ |
| 11 | Suíte de testes de integração + relatório de cobertura | ✅ |
| 12 | Persistência: Create e Read de produtos via JDBC com `PreparedStatement` | ✅ |
| 13 | Persistência: Update e Delete de produtos via JDBC, políticas de exclusão e finalização transacional no serviço | ✅ |
| 14 | Migração para Spring Boot, JPA, Spring Data e transações | ✅ |
| 15 | API REST + pipeline CI/CD | ✅ |
| 16 | Entrega final, documentação e apresentação | ⏳ |

Documentação das entregas em `docs/`: testes funcionais (aula 08), mapa de exceções (09),
plano de testes (10), relatório de cobertura (11) e política de exclusão (13).

## Combinado da equipe (ética e convivência)

1. Registre no Git a contribuição de quem a realizou e preserve o crédito de autores anteriores.
2. Submeta mudanças em branches, com descrição e testes, para revisão pela dupla.
3. Use dados fictícios em ensaios e mantenha credenciais fora do repositório.

## Licença

Projeto acadêmico — Faculdade de Tecnologia SENAI "Antonio Adolpho Lobbe".
