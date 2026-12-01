# API REST — Aula 15

Java 17, Spring Boot e Maven. Execute `mvn spring-boot:run`. A API escuta em 127.0.0.1:8080; uso acadêmico local, dados exclusivamente fictícios e armazenamento em memória. A aplicação console original continua disponível. Não há gateway de pagamento real nem armazenamento de cartões.

| Método | Caminho | Resultado |
|---|---|---|
| GET | /produtos e /produtos/{id} | 200 |
| POST | /produtos | 201 + Location |
| PUT | /produtos/{id} | 200 |
| DELETE | /produtos/{id} | 204 |
| GET | /clientes e /clientes/{id} | 200 |
| POST | /clientes | 201 + Location |
| PUT | /clientes/{id} | 200 |
| DELETE | /clientes/{id} | 204 |
| GET | /clientes/{id}/pedidos | 200 |
| GET | /pedidos e /pedidos/{id} | 200 |
| POST | /pedidos | 201 + Location |
| POST | /pedidos/{id}/itens | 200 |
| DELETE | /pedidos/{id}/itens/{codigo} | 200 |
| POST | /pedidos/{id}/pagamento | 200 |
| POST | /pedidos/{id}/cancelamento | 200 |
| DELETE | /pedidos/{id} | 204 |

Erros: 400 dados inválidos, 404 registro inexistente, 409 conflito de negócio. O boleto mantém a regra original de não aprovação imediata. Não publicar esta API sem autenticação/autorização e persistência apropriadas.

Exemplo POST /produtos: {"codigo":"demo-mouse","nome":"Mouse Demo","descricao":"Produto fictício","preco":89.90,"estoque":20}

Exemplo POST /clientes: {"nome":"Cliente Demo","cpf":"00000000000","email":"demo@example.invalid","endereco":{"cep":"00000000","rua":"Rua fictícia","numero":"1","bairro":"Demo","cidade":"Demo","estado":"SP"}}

Exemplo POST /pedidos: {"numero":"DEMO-1","cpf":"00000000000"}

Exemplo POST /pedidos/DEMO-1/itens: {"codigo":"demo-mouse","quantidade":1}

Exemplo POST /pedidos/DEMO-1/pagamento: {"metodo":"PIX"}

CI: push na main e PR executam mvn clean verify, com JaCoCo e artefatos. O workflow de Pages continua separado.
