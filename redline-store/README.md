# Redline Store — versão evoluída

Projeto React + Vite preservando a estrutura original do e-commerce.

## Executar localmente

Use Node.js 24 ou mais recente. Na pasta `redline-store`:

```bash
npm ci
npm run build
npm run server
```

Abra `http://localhost:3001/ecommerce-pedidos-alfa/`. Para desenvolver com recarga automática, deixe o servidor na porta 3001 e rode `npm run dev` em outro terminal. A hospedagem estática oferece o catálogo padrão e o checkout demonstrativo. Contas e novos produtos exigem o servidor Node.js.

## Contas e catálogo

Em **Minha conta**, crie uma conta com nome, e-mail e senha de pelo menos 12 caracteres. O SQLite grava a conta e o hash da senha em `.data/store.sqlite`. Para escolher outro arquivo, use `REDLINE_DB` com o mesmo caminho no servidor e no comando de administração.

Todo cadastro público cria uma conta de cliente. Para habilitar o painel de administração de uma conta já cadastrada e verificada pelo operador, rode no servidor:

```bash
npm run admin -- admin@example.com
```

Reabra **Minha conta** para carregar o perfil atualizado. Em **Cadastrar produto**, preencha os campos e salve. O item fica disponível no catálogo, na busca, nos favoritos e no carrinho.

Para hospedar o servidor, use armazenamento persistente para `REDLINE_DB` e HTTPS com `REDLINE_SECURE_COOKIE=1`.

## O que foi ampliado

- Catálogo com 36 produtos fictícios, descrições, marcas, avaliações e especificações.
- Imagens de referência fornecidas para periféricos e novos assets locais.
- Modal de detalhes de produto, quantidade e favoritos.
- Carrossel de destaque, coleções de mais vendidos e lançamentos.
- Filtros por categoria, marca, preço máximo e avaliação; busca com sugestões.
- Carrinho lateral com persistência local, controle de quantidade, remoção e estimativa de frete por CEP.
- Checkout demonstrativo em quatro etapas, consulta de CEP via ViaCEP, cupom simulado, PIX e boleto fictícios e cartão visual demonstrativo.
- Seções de setup, avaliações e newsletter.
- Animações responsivas e respeito à preferência de movimento reduzido.

## Segurança da demonstração

O QR Code do Pix pode ser escaneado e contém somente o código demonstrativo exibido na tela. O checkout não processa pagamentos. Não informe dados reais de cartão. Os campos do cartão existem apenas na memória da tela e não são enviados ou gravados em `localStorage`. Os produtos, preços, avaliações, cupons, frete e confirmações são fictícios.

### Estoque de produtos

A opção **Estoque** da loja local mostra os produtos cadastrados pelo painel e o estoque da demonstração Java, em listas separadas. Administradores podem alternar entre **Cadastrar produto** e **Estoque** em **Minha conta** e usar os botões **+** e **−** para ajustar uma unidade.

Os produtos da loja já cadastrados aparecem com **Sem saldo definido** até o primeiro ajuste. O saldo é salvo no mesmo SQLite da conta e do catálogo. O checkout demonstrativo da vitrine não baixa esse estoque. A lista da demonstração Java depende da API Java na porta 8080. Para criar os produtos dessa lista, rode `mvn '-Dspring-boot.run.profiles=demo' spring-boot:run` na raiz do projeto.
