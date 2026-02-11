# Visão Geral da Aplicação

## O que é este projeto?

Uma aplicação mobile-first de extrato bancário construída com **Next.js 16**, **React 19** e **Tailwind CSS 4**. Simula a home de um app financeiro com:

- Header com botões de ação
- Cards de saldo (cofrinhos e open finance)
- Carrossel de atalhos (pix, cartões, etc.)
- Lista de lançamentos com infinite scroll

## Estrutura de Pastas

```
src/
├── app/                    # App Router do Next.js
│   ├── layout.tsx          # Layout raiz (HTML, fonts, CSS global)
│   ├── page.tsx            # Página principal (compõe todos os componentes)
│   ├── globals.css         # Estilos globais + utilitário scrollbar-hide
│   └── api/
│       └── extrato/
│           └── route.ts    # API Route - endpoint GET /api/extrato
├── components/             # Componentes React
│   ├── Header.tsx          # Header da aplicação
│   ├── BalanceCards.tsx     # Cards de saldo
│   ├── ShortcutCarousel.tsx# Carrossel de atalhos
│   ├── ExtratoCard.tsx     # Componente principal do extrato (lógica)
│   ├── ExtratoSkeleton.tsx # Skeleton loading do extrato
│   └── ExtratoError.tsx    # Estado de erro com retry
├── contracts/              # Tipos TypeScript (contratos da API)
│   └── extrato.ts          # Interfaces: ItemExtrato, Paginacao, etc.
└── mocks/                  # Dados mockados
    └── extrato.ts          # Arrays de lançamentos recentes e futuros
```

## Como rodar

```bash
npm install
npm run dev    # http://localhost:3000
```

## Stack

| Tecnologia      | Versão | Para quê                          |
|-----------------|--------|-----------------------------------|
| Next.js         | 16     | Framework React com App Router    |
| React           | 19     | Biblioteca de UI                  |
| TypeScript      | 5      | Tipagem estática                  |
| Tailwind CSS    | 4      | Estilização utility-first         |

## Fluxo da Página

```
page.tsx (Server Component)
  └── <div max-w-md mx-auto>     ← Container mobile-first
       ├── <Header />             ← Rola junto com a página
       ├── <BalanceCards />       ← Rola junto com a página
       ├── <ShortcutCarousel />   ← Rola junto com a página
       └── <ExtratoCard />        ← Sticky header quando chega ao topo
            ├── <ExtratoSkeleton />  (se loading)
            ├── <ExtratoError />     (se erro)
            └── Lista de itens       (se sucesso)
```

## Conceito: Mobile-First

A classe `max-w-md mx-auto` no container limita a largura máxima a **448px** e centraliza. Isso simula uma tela de celular mesmo em monitores grandes. Todas as decisões de layout foram tomadas pensando primeiro no mobile.
