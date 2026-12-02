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

Ao cadastrar um produto, arraste uma foto ou clique para selecionar um arquivo JPG, PNG ou WebP de até 10 MB. A prévia mostra a foto antes de salvar. O upload é opcional: sem foto, a loja usa a imagem da categoria. Imagens que já usavam URL continuam disponíveis.

As fotos enviadas são convertidas para WebP, com até 1.200 px no lado maior, e ficam na pasta `product-images` ao lado do banco SQLite. Para hospedar a loja ou fazer backup, mantenha essa pasta junto ao arquivo do banco. Use HTTPS com `REDLINE_SECURE_COOKIE=1` na hospedagem.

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
