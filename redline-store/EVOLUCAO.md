# Redline Store — evolução do front-end

A versão original foi mantida em React + Vite. O back-end Java e a documentação acadêmica não foram modificados.

## Executar

Na raiz do repositório:

```bash
cd redline-store
npm ci
npm run dev
```

Para compilar: `npm run build`. O Vite utiliza `/ecommerce-pedidos-alfa/` como base do GitHub Pages. Para publicar, mantenha Settings → Pages → Source = GitHub Actions.

## Melhorias
- Carrossel com cinco destaques, controle manual e pausa.
- Catálogo com 40 produtos, além de três variantes do banner; filtros, paginação progressiva e recomendações.
- Compositor de setup com quatro categorias e adição conjunta ao carrinho.
- Cupom compartilhado entre carrinho e checkout: REDLINE10.
- Checkout em quatro etapas, com dados fictícios de exemplo, validações com mensagens e consulta de CEP opcional. Cartão, PIX e boleto apenas demonstrativos; não utilize informações pessoais ou bancárias reais.
- Animações, efeitos visuais, responsividade e preferência por movimento reduzido.

## Verificação nesta entrega
- 24 arquivos JS/JSX passaram na análise sintática do TypeScript.
- 43 identificadores de produtos e variantes únicos; todos os caminhos de imagens referenciam arquivos existentes.
- Instalação offline do npm indisponível por ausência do pacote Vite no cache. Compilação e testes de navegação em navegador não executados.
- As imagens existentes foram reutilizadas; não foram adicionadas fotografias externas.
