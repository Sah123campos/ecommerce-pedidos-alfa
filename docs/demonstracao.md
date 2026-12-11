# Demonstração do back-end Java

Use JDK 17 e Maven. O banco Java é separado do SQLite da vitrine Node.js. A API Java escuta apenas em `127.0.0.1:8080`.

## Preparar e executar

No PowerShell, a partir da raiz:

```powershell
$env:DB_URL = "jdbc:h2:file:./data/pedidos"
$env:DB_USER = "sa"
$env:DB_PASSWORD = ""
mvn '-Dspring-boot.run.profiles=demo' spring-boot:run
```

Em Bash, use `export DB_URL=jdbc:h2:file:./data/pedidos DB_USER=sa DB_PASSWORD=''`. Pode-se usar um banco PostgreSQL existente com `DB_URL=jdbc:postgresql://localhost:5432/pedidos` e as credenciais correspondentes. O perfil `demo` usa apenas dados fictícios: cria um cliente, dois produtos identificados por execução e um pedido com Pix simulado. A aplicação conserva pedidos anteriores.

O console mostra subtotal de R$ 250,00, recibo, status PAGO, dois itens, estoque 3 e 4 e erro de estoque insuficiente. Use o número `DEMO-...` impresso para conferir os mesmos registros por SQL.

## Consultas

No PostgreSQL, execute em seu cliente SQL. No H2 em arquivo, encerre a aplicação antes de abrir o mesmo arquivo em modo local no cliente H2. Use a URL, usuário e senha da execução.

```sql
SELECT cpf, nome FROM clientes WHERE cpf = '00000000001';
SELECT numero, situacao, comprovante FROM pedidos WHERE numero = 'DEMO-...';
SELECT i.produto_codigo, i.quantidade, i.preco_praticado,
       i.quantidade * i.preco_praticado AS subtotal, p.quantidade_em_estoque
FROM itens_pedido i
JOIN produtos p ON p.codigo = i.produto_codigo
WHERE i.pedido_numero = 'DEMO-...'
ORDER BY i.posicao;
```

O CRUD do catálogo com JDBC está em `CatalogoJdbc`. O fluxo de pedidos e os endpoints usam Spring Data JPA. A finalização baixa o estoque, registra o pagamento e grava o pedido em uma transação. O teste `PersistenciaPedidosTest` confirma tanto o resultado no banco quanto o rollback quando o segundo item falha.

## Ensaio de 10 minutos

- **0–1 min** — Samuel apresenta o problema e a matriz no README.
- **1–5 min** — executem o fluxo ao vivo, mostrem os dados via SQL e o erro de estoque.
- **5–7 min** — expliquem as camadas, a composição do pedido e o contrato `ProcessadorPagamento`.
- **7–9 min** — Rafael mostra `mvn test` e o JaCoCo. Abram o histórico do Git e um PR com revisão registrada.
- **9–10 min** — indiquem que os pagamentos são simulados e expliquem o próximo passo.

Façam dois ensaios na máquina que será usada na apresentação. Para o plano B, guardem capturas do console, dos SELECTs e do JaCoCo, além de um vídeo de até dois minutos mostrando a execução real. Se a aplicação não subir no primeiro minuto, usem o plano B e sigam o roteiro.

## Evidências do ensaio registrado

A sequência abaixo reproduz as saídas reais do console, do cliente SQL e dos relatórios da execução em H2 com JDK 17.

- [Fluxo do pedido](evidencias/01.png)
- [Conferência no banco](evidencias/02.png)
- [Testes e cobertura](evidencias/03.png)
- [Vídeo curto do plano B (23 segundos)](evidencias/plano-b.mp4)
