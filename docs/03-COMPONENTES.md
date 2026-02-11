# Componentes da Aplicação

## page.tsx — A página principal

```typescript
// Sem "use client" → é um Server Component (renderiza no servidor)
import Header from "@/components/Header";
// O "@/" é um alias para "src/" configurado pelo Next.js

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      {/* min-h-screen: altura mínima = 100vh (tela toda) */}
      {/* max-w-md: largura máxima 448px (mobile) */}
      {/* mx-auto: centraliza horizontalmente */}
      <Header />
      <BalanceCards />
      <ShortcutCarousel />
      <ExtratoCard />
    </div>
  );
}
```

### Conceito: Server vs Client Components

- **Server Component** (padrão): renderiza no servidor, gera HTML pronto. Não pode usar hooks (`useState`, `useEffect`) nem eventos (`onClick`).
- **Client Component** (`"use client"`): renderiza no navegador, pode usar hooks e interatividade.

A `page.tsx` é Server Component porque só compõe outros componentes. Cada componente filho decide se precisa ser Client.

---

## Header.tsx

```typescript
"use client"; // Client Component por ter potencial interatividade

export default function Header() {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-gray-900 text-white">
      {/* flex: layout flexbox horizontal */}
      {/* items-center: alinha verticalmente ao centro */}
      {/* justify-between: empurra logo para esquerda, botões para direita */}
      <span className="text-lg font-bold">extrato</span>
      <div className="flex gap-2">
        {/* gap-2: espaço de 8px entre os botões */}
        <button className="w-10 h-10 ...">
          {/* SVG inline do ícone de notificação */}
        </button>
        <button className="w-10 h-10 ...">
          {/* SVG inline do ícone de configurações */}
        </button>
      </div>
    </header>
  );
}
```

### Por que SVG inline?

Em vez de importar uma biblioteca de ícones (lucide, heroicons), usamos SVG direto no JSX. Vantagem: zero dependências extras. Desvantagem: código mais verboso.

---

## BalanceCards.tsx

```typescript
"use client";

export default function BalanceCards() {
  return (
    <div className="grid grid-cols-2 gap-3 px-4 py-4">
      {/* grid grid-cols-2: CSS Grid com 2 colunas iguais */}
      {/* gap-3: espaço de 12px entre os cards */}

      {/* Card Cofrinhos */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            {/* Ícone SVG roxo */}
          </div>
          <span className="text-xs text-gray-500 font-medium">Cofrinhos</span>
        </div>
        <p className="text-xl font-bold text-gray-900">R$ 4.230,00</p>
        <p className="text-xs text-green-600 mt-1">+R$ 350,00 este mês</p>
        {/* text-green-600: verde para indicar valor positivo */}
      </div>

      {/* Card Open Finance - mesma estrutura */}
    </div>
  );
}
```

### Conceito: CSS Grid vs Flexbox

- **Grid** (`grid grid-cols-2`): ideal para layouts em grade, onde você quer N colunas iguais
- **Flexbox** (`flex`): ideal para alinhar itens em uma linha ou coluna

Aqui usamos Grid porque queremos exatamente 2 cards do mesmo tamanho lado a lado.

---

## ShortcutCarousel.tsx

```typescript
"use client";

// Dados declarados fora do componente (não recriam a cada render)
const shortcuts = [
  { label: "Pix", icon: "⚡", color: "bg-green-100 text-green-700" },
  // ...
];

export default function ShortcutCarousel() {
  return (
    <div className="px-4 pb-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
          {/* overflow-x-auto: permite scroll horizontal */}
          {/* scrollbar-hide: classe customizada que esconde a barra */}

          {shortcuts.map((item) => (
            <button key={item.label} className="flex flex-col items-center gap-1.5 min-w-[60px] group">
              {/* min-w-[60px]: largura mínima para não encolher */}
              {/* group: permite estilizar filhos no hover do pai */}

              <div className={`w-12 h-12 rounded-full ${item.color} ... group-hover:scale-105 transition`}>
                {/* group-hover:scale-105: aumenta 5% quando hover no botão */}
                {/* transition: anima suavemente */}
                {item.icon}
              </div>
              <span className="text-[11px] ...">{item.label}</span>
              {/* text-[11px]: valor arbitrário do Tailwind */}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
```

### Conceito: `scrollbar-hide` (CSS customizado)

No `globals.css`:
```css
.scrollbar-hide {
  -ms-overflow-style: none;    /* IE/Edge */
  scrollbar-width: none;       /* Firefox */
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;               /* Chrome/Safari */
}
```

Isso esconde a barra de scroll mas mantém a funcionalidade de arrastar. Muito usado em carrosséis mobile.

### Conceito: `group` e `group-hover`

O Tailwind tem um sistema de "group": você marca um pai com `group`, e os filhos podem reagir ao hover do pai com `group-hover:`. Isso é útil quando você quer que o ícone mude quando o botão inteiro recebe hover.

---

## ExtratoSkeleton.tsx

```typescript
export default function ExtratoSkeleton() {
  return (
    <>
      {/* Fragment (<>) não cria div extra no DOM */}

      {/* Skeleton das tabs */}
      <div className="flex px-4 pb-3 gap-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-20" />
        <div className="h-4 bg-gray-100 rounded w-20" />
        {/* Duas barras cinzas que imitam os textos "Recentes" e "Futuros" */}
      </div>

      {/* Skeleton dos itens */}
      <div className="divide-y divide-gray-50">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3 animate-pulse">
            <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
            {/* ↑ Imita o ícone circular de categoria */}

            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-3.5 bg-gray-200 rounded w-3/4" />
              {/* ↑ Imita a descrição (75% da largura) */}
              <div className="h-2.5 bg-gray-100 rounded w-1/2" />
              {/* ↑ Imita a data (50% da largura) */}
            </div>

            <div className="h-3.5 bg-gray-200 rounded w-16" />
            {/* ↑ Imita o valor */}
          </div>
        ))}
      </div>
    </>
  );
}
```

### Conceito: Skeleton Loading

Em vez de mostrar "Carregando..." (texto), skeletons imitam o layout real com blocos cinzas animados. Isso:
1. Dá feedback visual imediato ao usuário
2. Evita "layout shift" (a tela não pula quando os dados carregam)
3. Parece mais profissional e moderno

### Conceito: `animate-pulse`

Classe do Tailwind que faz o elemento pulsar (opacidade vai e volta). Cria o efeito "shimmer" dos skeletons.

### Conceito: `Array.from({ length: 6 })`

Cria um array com 6 elementos (`[undefined, undefined, ...]`). O `.map((_, i) => ...)` usa o índice `i` como key para renderizar 6 skeleton rows.

---

## ExtratoError.tsx

```typescript
interface ExtratoErrorProps {
  retriesLeft: number;   // Quantas tentativas restam
  onRetry: () => void;   // Função a chamar quando clicar "Tentar novamente"
}

export default function ExtratoError({ retriesLeft, onRetry }: ExtratoErrorProps) {
  const hasRetries = retriesLeft > 0;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6">
      {/* flex-col: empilha verticalmente */}
      {/* items-center: centraliza horizontalmente */}
      {/* justify-center: centraliza verticalmente */}

      {/* Ícone de alerta */}
      <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <svg ...>{/* Triângulo de alerta */}</svg>
      </div>

      {/* Título */}
      <p className="text-sm font-semibold text-gray-900 mb-1">
        Não foi possível carregar os lançamentos
      </p>

      {/* Mensagem dinâmica */}
      <p className="text-xs text-gray-400 mb-5 text-center">
        {hasRetries
          ? `Ocorreu um erro inesperado. Você pode tentar novamente (${retriesLeft} tentativa${retriesLeft > 1 ? "s" : ""} restante${retriesLeft > 1 ? "s" : ""}).`
          : "Número máximo de tentativas atingido. Tente novamente mais tarde."}
      </p>

      {/* Botão só aparece se tem tentativas */}
      {hasRetries && (
        <button onClick={onRetry} className="...">
          Tentar novamente
        </button>
      )}
    </div>
  );
}
```

### Conceito: Componente "burro" (presentational)

O `ExtratoError` não sabe nada sobre a API ou o estado da aplicação. Ele só recebe props e renderiza. Quem controla a lógica de retry é o `ExtratoCard`. Isso torna o componente:
- **Reutilizável**: pode usar em qualquer lugar que tenha erro
- **Testável**: fácil de testar passando props diferentes
- **Simples**: não tem estado interno

### Conceito: Renderização condicional com `&&`

```tsx
{hasRetries && <button>...</button>}
```
Se `hasRetries` for `true`, renderiza o botão. Se for `false`, não renderiza nada. Isso é mais limpo que um `if/else` para casos simples.
