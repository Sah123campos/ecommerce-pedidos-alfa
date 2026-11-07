# Política de Exclusão — Aula 13

> Entrega da **Atividade Desafiadora da Aula 13** — CRUD completo, políticas de exclusão e operação transacional.
> Nesta versão os dados ficam **em memória** (`RepositorioEmMemoria`), atrás da interface `Repositorio<T, ID>`.

## Decisão da equipe: o que acontece com os dependentes quando o pai é excluído?

| Situação | Política | Argumento de negócio | Onde está no código |
|---|---|---|---|
| Excluir pedido que tem itens | **CASCADE** | O item de pedido não existe sem o pedido (composição). Os itens saem junto e o estoque volta. | `PedidoServico.excluir` → `Pedido.removerTodosOsItens` |
| Excluir cliente que tem pedidos | **RESTRICT** | O pedido é registro fiscal e histórico: precisa continuar sabendo quem comprou. | `ClienteServico.excluir` → `ExclusaoNaoPermitidaException` |
| Excluir produto que está em pedidos | **Soft delete** | O produto sai de linha, mas pedidos antigos continuam apontando para ele. Fica inativo e some do catálogo. | `ProdutoServico.excluir` → `setAtivo(false)` |
| Excluir produto que nunca foi vendido | **Exclusão física** | Ninguém depende dele; não há histórico a preservar. | `ProdutoServico.excluir` → `Repositorio.remover` |
| Excluir pedido já pago | **Não se exclui — cancela-se** | Pedido pago é registro fiscal. O cancelamento muda a situação para `CANCELADO` e devolve o estoque. | `PedidoServico.cancelar` |

## Como cada requisito da atividade foi atendido

| Requisito | Como foi feito |
|---|---|
| CRUD completo | `ProdutoServico`, `ClienteServico` e `PedidoServico` (itens: `adicionarItem` / `removerItem`) |
| Nenhuma alteração sem restrição | Toda alteração e exclusão é feita **pelo identificador** (código, CPF, número) |
| Retorno verificado | `Repositorio.atualizar` e `remover` devolvem `boolean`; `false` vira `RegistroNaoEncontradoException` |
| Id validado antes de alterar | Identificador vazio ou nulo é recusado (`IllegalArgumentException`) antes de mexer em qualquer dado |
| Soft delete com consultas filtrando | Produto inativo não aparece em `listarAtivos()` e não pode entrar em pedido novo |
| Operação transacional | `PedidoServico.finalizarPedido`: guarda o estoque antes, e se qualquer passo falhar (estoque, pagamento, produto inexistente) devolve tudo e não grava o pedido |
| Interface de repositório | `Repositorio<T, ID>` com a implementação `RepositorioEmMemoria` |
| Violações traduzidas | `ExclusaoNaoPermitidaException` com mensagem de negócio (ex.: *"Não é possível excluir Cliente 123...: possui 2 pedido(s) registrado(s)"*) |
| Desejável: atualização parcial | `ProdutoServico.atualizarEstoque` altera só o estoque |

## Testes

`RepositorioEmMemoriaTest`, `ProdutoServicoTest`, `ClienteServicoTest` e `PedidoServicoTest` (inclui os cenários de rollback).
Rodar com `mvn test`; `mvn verify` confere a cobertura mínima de 70% (medida: ~89%).
