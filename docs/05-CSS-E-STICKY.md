# CSS: Sticky Header, Scroll e Tailwind

## O efeito Sticky

O header "Lançamentos" + tabs gruda no topo quando o usuário scrolla. Vamos entender exatamente como.

### A estrutura HTML:

```
<body>                              ← quem faz scroll
  <div max-w-md>                    ← container da página
    <Header />                      ← scrolla normalmente
    <BalanceCards />                 ← scrolla normalmente
    <ShortcutCarousel />            ← scrolla normalmente
    <div min-h-screen>              ← ExtratoCard (container)
      <div sticky top-0 z-10>      ← ESTE gruda no topo
        <h2>Lançamentos</h2>
        <tabs />
      </div>
      <div>lista de itens</div>     ← scrolla normalmente
      <div ref={sentinel}>spinner</div>
    </div>
  </div>
</body>
```

### Como `position: sticky` funciona:

1. O elemento começa na posição normal no fluxo do documento
2. Quando o scroll faz ele chegar em `top: 0` (topo da viewport), ele "gruda"
3. Ele fica grudado enquanto o PAI (`ExtratoCard`) estiver visível
4. Quando o pai sai da tela, o sticky vai junto

```
Estado 1: Antes do scroll (sticky está na posição normal)
┌─────────────────────┐
│ Header              │
│ BalanceCards         │
│ ShortcutCarousel     │
│ ┌─────────────────┐ │
│ │ Lançamentos     │ │  ← sticky, mas ainda na posição normal
│ │ Recentes|Futuros│ │
│ ├─────────────────┤ │
│ │ Item 1          │ │
│ │ Item 2          │ │
└─┴─────────────────┴─┘

Estado 2: Após scroll (sticky grudou no topo)
┌─────────────────────┐
│ Lançamentos         │  ← grudou em top:0 (topo da viewport)
│ Recentes|Futuros    │
├─────────────────────┤
│ Item 3              │
│ Item 4              │
│ Item 5              │
│ Item 6              │
│ Item 7              │
│ 🔄 spinner          │
└─────────────────────┘
```

### Classes Tailwind envolvidas:

```
sticky  → position: sticky
top-0   → top: 0px (gruda no topo)
z-10    → z-index: 10 (fica acima dos itens da lista)
bg-white → background branco (senão os itens aparecem por trás)
```

### Regra CRÍTICA do sticky:

**O pai NÃO pode ter `overflow: hidden`, `overflow: auto` ou `overflow: scroll`.**

Se o pai tiver qualquer `overflow` diferente de `visible`, o sticky não funciona! Ele fica preso dentro do contexto de scroll do pai.

Por isso removemos `overflow-y-auto` do container em `page.tsx`. O scroll é feito pelo `<body>` naturalmente.

---

## min-h-screen no ExtratoCard

```css
min-h-screen → min-height: 100vh
```

Isso garante que o ExtratoCard tenha pelo menos a altura da tela inteira. Por quê?

1. O sticky precisa que o pai seja grande o suficiente para haver scroll
2. Sem `min-h-screen`, se tivesse poucos itens, o card seria pequeno e o sticky não teria "espaço" para grudar

---

## rounded-t-xl — Bordas arredondadas no topo

```css
rounded-t-xl → border-radius: 12px 12px 0 0
```

Arredonda só o topo do card, criando o efeito de "sheet" (folha) que sobe sobre o conteúdo acima. É um padrão visual muito usado em apps mobile (bottom sheet que sobe).

---

## divide-y divide-gray-50

```css
divide-y       → border-top: 1px solid (entre itens filhos)
divide-gray-50 → cor muito clara, quase invisível
```

Em vez de adicionar `border-bottom` em cada item, o `divide-y` coloca uma borda entre cada filho direto do container. É mais limpo e não precisa se preocupar com "borda no último item".

---

## Tailwind: Classes úteis usadas neste projeto

### Layout
| Classe          | CSS                        | Para quê                    |
|-----------------|----------------------------|-----------------------------|
| `flex`          | `display: flex`            | Layout flexbox              |
| `flex-1`        | `flex: 1 1 0%`            | Ocupa espaço disponível     |
| `flex-col`      | `flex-direction: column`   | Empilha verticalmente       |
| `grid grid-cols-2` | CSS Grid 2 colunas     | Cards lado a lado           |
| `gap-3`         | `gap: 12px`                | Espaço entre itens          |
| `shrink-0`      | `flex-shrink: 0`           | Não encolhe                 |
| `min-w-0`       | `min-width: 0`             | Permite truncate funcionar  |

### Espaçamento
| Classe   | CSS                  | Valor   |
|----------|----------------------|---------|
| `px-4`   | `padding-left/right` | 16px    |
| `py-3`   | `padding-top/bottom` | 12px    |
| `mb-4`   | `margin-bottom`      | 16px    |
| `space-y-2` | gap vertical entre filhos | 8px |

### Tipografia
| Classe         | CSS              | Para quê                     |
|----------------|------------------|------------------------------|
| `text-sm`      | `font-size: 14px`| Texto pequeno                |
| `text-xs`      | `font-size: 12px`| Texto extra pequeno          |
| `font-bold`    | `font-weight: 700` | Negrito                   |
| `font-semibold`| `font-weight: 600` | Semi-negrito              |
| `truncate`     | `text-overflow: ellipsis` | Corta texto com "..." |

### Visual
| Classe          | Para quê                           |
|-----------------|------------------------------------|
| `rounded-xl`    | Borda arredondada grande (12px)    |
| `shadow-sm`     | Sombra sutil                       |
| `border`        | Borda de 1px                       |
| `animate-pulse` | Animação pulsante (skeleton)       |
| `animate-spin`  | Animação giratória (spinner)       |
| `transition`    | Transição suave em hover           |

### Responsivo/Posição
| Classe       | Para quê                               |
|--------------|----------------------------------------|
| `sticky`     | Gruda no scroll                        |
| `top-0`      | Posição top quando sticky              |
| `z-10`       | Fica acima de outros elementos         |
| `overflow-x-auto` | Scroll horizontal quando necessário |
