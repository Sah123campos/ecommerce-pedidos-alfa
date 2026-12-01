# Redline Store — versão evoluída

Projeto React + Vite preservando a estrutura original do e-commerce.

## Executar localmente

```bash
npm install
npm run dev
```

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

O checkout não processa pagamentos. Não informe dados reais de cartão. Os campos do cartão existem apenas na memória da tela e não são enviados ou gravados em `localStorage`. Os produtos, preços, avaliações, cupons, frete e confirmações são fictícios.
