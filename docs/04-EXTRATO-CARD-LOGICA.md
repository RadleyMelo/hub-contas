# ExtratoCard — A lógica completa

Este é o componente mais complexo da aplicação. Vamos decompor cada parte.

## Visão geral dos estados

```typescript
const [activeTab, setActiveTab] = useState<Tab>("recentes");
// Qual tab está ativa: "recentes" ou "futuro"

const [tabs, setTabs] = useState<Record<Tab, TabState>>({
  recentes: { items: [], currentPage: 0, hasMore: true },
  futuro:   { items: [], currentPage: 0, hasMore: true },
});
// Cada tab tem seu próprio estado independente:
//   items       → os lançamentos já carregados (acumulados)
//   currentPage → última página carregada
//   hasMore     → se ainda tem mais páginas

const [loading, setLoading] = useState(true);
// true = carregamento inicial (mostra skeleton)

const [loadingMore, setLoadingMore] = useState(false);
// true = carregando próxima página (mostra spinner)

const [error, setError] = useState(false);
// true = API retornou erro

const [retryCount, setRetryCount] = useState(0);
// Quantas vezes o usuário já clicou "Tentar novamente"

const sentinelRef = useRef<HTMLDivElement>(null);
// Referência ao div "sentinela" para o IntersectionObserver
```

### Conceito: `Record<Tab, TabState>`

`Record<K, V>` é um tipo do TypeScript que cria um objeto onde:
- As chaves são do tipo `K` (aqui: `"recentes" | "futuro"`)
- Os valores são do tipo `V` (aqui: `TabState`)

É como dizer: "um objeto que obrigatoriamente tem as chaves 'recentes' e 'futuro', ambas com valor TabState".

### Conceito: `useRef`

`useRef` cria uma "caixa" que guarda um valor sem causar re-render quando muda. Aqui usamos para guardar a referência ao elemento DOM do sentinel (para o IntersectionObserver). Diferente de `useState`, mudar o `.current` de um ref não re-renderiza o componente.

---

## fetchPage — Buscar uma página

```typescript
const fetchPage = useCallback(async (tab: Tab, page: number) => {
  const paramKey = tab === "recentes" ? "paginaRecentes" : "paginaFuturo";
  // Se tab="recentes" → paramKey="paginaRecentes"
  // Se tab="futuro"   → paramKey="paginaFuturo"

  const res = await fetch(`/api/extrato?${paramKey}=${page}`);
  // Faz GET /api/extrato?paginaRecentes=2  (por exemplo)

  if (!res.ok) throw new Error("Erro na API");
  // Se status não é 2xx (ex: 500), lança erro
  // O throw faz o código pular para o catch de quem chamou

  const json: ExtratoResponse = await res.json();
  // Converte o body da resposta para objeto JavaScript

  const secao = json.data.find((s) => s.id === tab);
  // Procura no array a seção que corresponde à tab
  // .find() retorna o primeiro item que satisfaz a condição

  return secao ?? null;
  // ?? é o "nullish coalescing": se secao for undefined, retorna null
}, []);
```

### Conceito: `useCallback`

`useCallback` memoriza uma função. Sem ele, toda vez que o componente re-renderiza, uma nova função seria criada. Com `useCallback`, a mesma referência de função é mantida entre renders.

O array `[]` no final é a lista de dependências — como está vazio, a função é criada uma vez e nunca recria. Se tivesse `[algumaVariavel]`, recriaria quando essa variável mudasse.

**Por que isso importa?** Porque `fetchPage` é usada dentro de `useEffect`. Se a referência mudar, o effect roda de novo. Com `useCallback([])`, ele mantém a referência estável.

### Conceito: `async/await`

```typescript
const res = await fetch(...);
```
`fetch` retorna uma Promise (algo que "vai ter um valor no futuro"). O `await` pausa a execução até a Promise resolver. Sem await, `res` seria a Promise em si, não a resposta.

### Conceito: `throw`

`throw new Error(...)` "lança" um erro. A execução para imediatamente e vai para o `catch` mais próximo na cadeia de chamadas.

---

## loadInitial — Carregamento inicial

```typescript
const loadInitial = useCallback(async () => {
  setLoading(true);     // Ativa skeleton
  setError(false);      // Limpa erro anterior (caso seja retry)

  try {
    const [recentes, futuro] = await Promise.all([
      fetchPage("recentes", 1),
      fetchPage("futuro", 1),
    ]);
    // Promise.all executa as duas chamadas EM PARALELO
    // Espera AMBAS terminarem antes de continuar
    // O resultado é um array: [resultadoRecentes, resultadoFuturo]

    // Desestruturação: [recentes, futuro] = [resultado1, resultado2]

    setTabs({
      recentes: {
        items: recentes?.items ?? [],
        // recentes?.items → se recentes for null, retorna undefined
        // ?? [] → se for undefined/null, usa array vazio
        currentPage: 1,
        hasMore: recentes?.pagination.proxima !== null,
        // Se proxima é 2 → hasMore = true
        // Se proxima é null → hasMore = false (acabou)
      },
      futuro: { /* mesma lógica */ },
    });
  } catch {
    setError(true);     // Qualquer erro → mostra tela de erro
  } finally {
    setLoading(false);  // Sempre desativa loading, com ou sem erro
  }
}, [fetchPage]);
```

### Conceito: `Promise.all`

```typescript
await Promise.all([promiseA, promiseB])
```
Executa promessas em paralelo. Se uma falhar, todas falham (o catch pega). Alternativa serial seria:
```typescript
const a = await promiseA;  // espera A terminar
const b = await promiseB;  // SÓ DEPOIS espera B
```
Com `Promise.all`, se A demora 500ms e B demora 300ms, o total é 500ms (paralelo). Sem, seria 800ms (serial).

### Conceito: `try/catch/finally`

```typescript
try {
  // Código que pode dar erro
} catch {
  // Executado SE deu erro
} finally {
  // Executado SEMPRE (com ou sem erro)
}
```
O `finally` garante que `setLoading(false)` roda mesmo se der erro. Sem ele, se o catch esquecesse de desativar o loading, o skeleton ficaria para sempre.

### Conceito: Optional chaining (`?.`)

```typescript
recentes?.items
```
Se `recentes` for `null` ou `undefined`, retorna `undefined` sem dar erro. Sem o `?.`, acessar `.items` de `null` daria `TypeError: Cannot read property 'items' of null`.

---

## handleRetry — Tentar novamente

```typescript
const handleRetry = () => {
  if (retryCount < MAX_RETRIES) {  // MAX_RETRIES = 3
    setRetryCount((prev) => prev + 1);
    // Incrementa o contador usando a forma funcional do setState
    // (prev) => prev + 1 garante que usa o valor mais recente

    loadInitial();
    // Chama o carregamento inicial novamente
  }
};
```

**Fluxo de retry:**
1. Usuário clica "Tentar novamente"
2. `retryCount` vai de 0 → 1 (sobram 2 tentativas)
3. `loadInitial()` mostra skeleton e tenta buscar dados
4. Se falhar de novo: retryCount 1 → 2 (sobra 1 tentativa)
5. Se falhar de novo: retryCount 2 → 3 (0 tentativas, botão some)

---

## loadMore — Infinite scroll

```typescript
const loadMore = useCallback(async () => {
  const tab = tabs[activeTab];
  // Pega o estado da tab ativa

  if (!tab.hasMore || loadingMore) return;
  // Guards (proteções):
  // - Se não tem mais páginas → não faz nada
  // - Se já está carregando → não faz nada (evita chamadas duplicadas)

  setLoadingMore(true);
  try {
    const nextPage = tab.currentPage + 1;
    const secao = await fetchPage(activeTab, nextPage);

    if (secao) {
      setTabs((prev) => ({
        ...prev,                    // Mantém a outra tab intacta
        [activeTab]: {              // Atualiza só a tab ativa
          items: [...prev[activeTab].items, ...secao.items],
          // CONCATENA: itens antigos + novos itens
          // Spread operator: [...array1, ...array2] junta os dois arrays
          currentPage: nextPage,
          hasMore: secao.pagination.proxima !== null,
        },
      }));
    }
  } catch {
    // Erros no infinite scroll são silenciosos
    // Não mostra tela de erro, o usuário pode tentar scrollar de novo
  } finally {
    setLoadingMore(false);
  }
}, [activeTab, tabs, loadingMore, fetchPage]);
```

### Conceito: Spread operator (`...`)

```typescript
[...array1, ...array2]
```
"Espalha" os itens dos arrays em um novo array. Exemplo:
```typescript
const a = [1, 2, 3];
const b = [4, 5];
const c = [...a, ...b]; // [1, 2, 3, 4, 5]
```

Usamos para ADICIONAR os novos itens ao final da lista existente, sem perder os anteriores.

### Conceito: Computed property name `[activeTab]`

```typescript
{ [activeTab]: { ... } }
```
O `[activeTab]` usa o VALOR da variável como nome da chave. Se `activeTab = "recentes"`, é equivalente a `{ recentes: { ... } }`.

---

## IntersectionObserver — Detectar scroll

```typescript
useEffect(() => {
  const sentinel = sentinelRef.current;
  // Pega o elemento DOM referenciado pelo ref

  if (!sentinel) return;
  // Se o elemento não existe (loading/error), não faz nada

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        // isIntersecting = true quando o elemento está visível na tela
        loadMore();
      }
    },
    { threshold: 0.1 }
    // threshold: 0.1 = dispara quando 10% do elemento está visível
  );

  observer.observe(sentinel);
  // Começa a observar o elemento sentinel

  return () => observer.disconnect();
  // Cleanup: para de observar quando o componente desmonta
  // ou quando as dependências mudam
}, [loadMore]);
```

### Conceito: IntersectionObserver

API nativa do navegador que detecta quando um elemento entra ou sai da viewport (área visível). Muito mais eficiente que escutar o evento `scroll`, que dispara centenas de vezes por segundo.

**Como funciona no infinite scroll:**

```
┌──────────────────┐
│    Viewport       │  ← O que o usuário vê
│                   │
│  Item 8           │
│  Item 9           │
│  Item 10          │
│  ┌──────────────┐ │
│  │   Sentinel   │ │  ← Quando este div aparece → loadMore()
│  └──────────────┘ │
└──────────────────┘
```

O "sentinel" é um div invisível (só tem o spinner) posicionado ABAIXO da lista. Quando o usuário scrolla até lá, o observer dispara e carrega mais itens.

### Conceito: Cleanup function do useEffect

```typescript
return () => observer.disconnect();
```
O `useEffect` pode retornar uma função de "limpeza". Ela roda:
1. Quando o componente desmonta
2. Antes do effect rodar novamente (quando dependências mudam)

Sem isso, teríamos observers acumulando, observando elementos que já não existem.

---

## Renderização condicional — Os 3 estados

O ExtratoCard tem 3 estados mutuamente exclusivos:

```tsx
{/* 1. LOADING → Skeleton */}
{loading && <ExtratoSkeleton />}

{/* 2. ERRO → Tela de erro com retry */}
{error && !loading && (
  <ExtratoError retriesLeft={MAX_RETRIES - retryCount} onRetry={handleRetry} />
)}

{/* 3. SUCESSO → Tabs + Lista */}
{!error && !loading && (
  <>
    <div className="divide-y divide-gray-50">
      {currentTab.items.map((item) => (...))}
    </div>
    {currentTab.hasMore && (
      <div ref={sentinelRef}>spinner</div>
    )}
  </>
)}
```

O header sticky com "Lançamentos" aparece SEMPRE. As tabs só aparecem no estado de sucesso.

### Diagrama de estados:

```
                  ┌─────────┐
    mount ──────► │ LOADING │
                  └────┬────┘
                       │
              ┌────────┴────────┐
              ▼                 ▼
         ┌─────────┐      ┌─────────┐
         │ SUCESSO │      │  ERRO   │
         └─────────┘      └────┬────┘
                               │ retry (máx 3x)
                          ┌────▼────┐
                          │ LOADING │
                          └────┬────┘
                     ┌─────────┴────────┐
                     ▼                  ▼
                ┌─────────┐       ┌─────────┐
                │ SUCESSO │       │  ERRO   │
                └─────────┘       └─────────┘
```
