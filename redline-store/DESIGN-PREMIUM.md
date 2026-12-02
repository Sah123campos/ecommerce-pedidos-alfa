# Redline Store — identidade premium

Base: versão evoluída do projeto existente. A estrutura React/Vite, catálogo, carrinho, favoritos, checkout demonstrativo e workflow Pages foram preservados.

## Sistema visual
- Azul-marinho `#14213D`, creme `#F4EDE0`, superfícies claras, azuis intermediários, tipografia Manrope com fallback local.
- Variáveis centrais em `src/styles/base.css`; refinamentos em `src/styles/premium.css`.
- Catálogo claro, categorias e ofertas escuras, checkout em cartões creme; foco, contraste, estados de seleção e menus responsivos.
- Animações CSS/React: troca loja/checkout, carrossel, categorias e filtros, modal com saída, drawers, favoritos, contador do carrinho e etapas do checkout. Preferência de movimento reduzido respeitada. Nenhuma biblioteca de animação adicional.

## Executar
```sh
npm ci
npm run dev
npm run build
```

## Validação realizada
Análise sintática de 24 arquivos JS/JSX. Build e validação visual não executados: instalação offline de dependências falhou por ausência do Vite no cache. Testar em navegador após instalar dependências. Checkout é simulação; usar somente dados fictícios.
