# Contratos TypeScript e API

## Por que usar contratos (interfaces)?

Contratos definem o "formato" dos dados. Quando o frontend e o backend compartilham as mesmas interfaces, você garante que os dados trocados têm a estrutura esperada. Se alguém mudar o formato, o TypeScript avisa na hora.

## As interfaces (`src/contracts/extrato.ts`)

```typescript
// Um item de lançamento (uma transação)
export interface ItemExtrato {
  id: string;                         // Identificador único
  tipo: "credito" | "debito";        // Union type - só aceita esses 2 valores
  descricao: string;                  // Ex: "Supermercado Extra"
  valor: number;                      // Ex: 253.47
  data: string;                       // Ex: "2026-02-10" (formato ISO)
  categoria: string;                  // Ex: "alimentacao", "moradia"
  metodoPagamento: string;            // Ex: "cartao", "pix", "boleto"
}

// Informações de paginação
export interface Paginacao {
  atual: number;          // Página atual (ex: 1)
  proxima: number | null; // Próxima página (null = não tem mais)
  total: number;          // Total de páginas
}

// Uma seção do extrato (recentes ou futuros)
export interface SecaoExtrato {
  id: "recentes" | "futuro";  // Qual seção é
  pagination: Paginacao;       // Info de paginação desta seção
  items: ItemExtrato[];        // Os lançamentos desta página
}

// Resposta completa da API
export interface ExtratoResponse {
  data: SecaoExtrato[];  // Array com as seções
}
```

### Conceito: Union Types

`tipo: "credito" | "debito"` significa que só aceita exatamente essas duas strings. Se você tentar `tipo: "outro"`, o TypeScript dá erro. Isso é muito mais seguro que usar `string` genérico.

### Conceito: `number | null`

`proxima: number | null` significa "ou é um número, ou é null". Usamos `null` para indicar "não existe próxima página".

---

## A API Route (`src/app/api/extrato/route.ts`)

No Next.js App Router, qualquer arquivo `route.ts` dentro de `src/app/api/` vira um endpoint HTTP automaticamente.

O arquivo `src/app/api/extrato/route.ts` cria o endpoint `GET /api/extrato`.

### Como funciona passo a passo:

```typescript
const ITEMS_POR_PAGINA = 10;
```
Define quantos itens cada página retorna.

```typescript
const SIMULAR_ERRO = true;
```
Flag para testes. Quando `true`, 50% das requisições retornam erro 500.

### A função `paginar()`

```typescript
function paginar(items: ItemExtrato[], pagina: number) {
  const total = Math.ceil(items.length / ITEMS_POR_PAGINA);
  // Math.ceil(40 / 10) = 4 páginas

  const paginaSegura = Math.max(1, Math.min(pagina, total));
  // Garante que a página está entre 1 e total
  // Se alguém pedir página 99, volta para a última

  const inicio = (paginaSegura - 1) * ITEMS_POR_PAGINA;
  // Página 1: inicio = 0, Página 2: inicio = 10

  const paginados = items.slice(inicio, inicio + ITEMS_POR_PAGINA);
  // Corta o array: [0..9], [10..19], etc.

  return { paginados, total };
}
```

### A função `GET()`

```typescript
export async function GET(request: NextRequest) {
  // 1. Simulação de erro (para testes)
  if (SIMULAR_ERRO && Math.random() < 0.5) {
    return NextResponse.json({ error: "Erro" }, { status: 500 });
  }

  // 2. Lê os query params da URL
  const paginaRecentes = Number(searchParams.get("paginaRecentes")) || 1;
  // /api/extrato?paginaRecentes=2 → paginaRecentes = 2
  // /api/extrato                  → paginaRecentes = 1 (default)

  // 3. Pagina os dados mockados
  const recentes = paginar(lancamentosRecentes, paginaRecentes);

  // 4. Monta a resposta com info de paginação
  const secaoRecentes = {
    id: "recentes",
    pagination: {
      atual: 1,
      proxima: 2,     // null se for a última página
      total: 4,
    },
    items: [...],      // 10 itens desta página
  };

  // 5. Retorna JSON
  return NextResponse.json({ data: [secaoRecentes, secaoFuturo] });
}
```

### Conceito: Query Parameters

A URL `/api/extrato?paginaRecentes=2&paginaFuturo=1` envia parâmetros na URL.
O `searchParams.get("paginaRecentes")` lê o valor "2" como string, e `Number()` converte para número.

### Conceito: `|| 1` (fallback)

`Number(searchParams.get("paginaRecentes")) || 1` significa:
- Se o parâmetro existir e for um número válido → usa ele
- Se não existir ou for inválido (NaN) → usa 1 como padrão

### Exemplo de resposta da API:

```json
{
  "data": [
    {
      "id": "recentes",
      "pagination": { "atual": 1, "proxima": 2, "total": 4 },
      "items": [
        {
          "id": "rec-001",
          "tipo": "debito",
          "descricao": "Supermercado Extra",
          "valor": 253.47,
          "data": "2026-02-10",
          "categoria": "alimentacao",
          "metodoPagamento": "cartao"
        }
      ]
    },
    {
      "id": "futuro",
      "pagination": { "atual": 1, "proxima": null, "total": 1 },
      "items": [...]
    }
  ]
}
```
