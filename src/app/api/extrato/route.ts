import { NextRequest, NextResponse } from "next/server";
import { lancamentosRecentes, lancamentosFuturos } from "@/mocks/extrato";
import { ExtratoResponse, ItemExtrato, SecaoExtrato } from "@/contracts/extrato";

const ITEMS_POR_PAGINA = 10;

// Simula erro aleatório para testes (50% de chance)
const SIMULAR_ERRO = true;

function paginar(
  items: ItemExtrato[],
  pagina: number
): { paginados: ItemExtrato[]; total: number } {
  const total = Math.ceil(items.length / ITEMS_POR_PAGINA);
  const paginaSegura = Math.max(1, Math.min(pagina, total));
  const inicio = (paginaSegura - 1) * ITEMS_POR_PAGINA;
  const paginados = items.slice(inicio, inicio + ITEMS_POR_PAGINA);
  return { paginados, total };
}

export async function GET(request: NextRequest) {
  // Simula latência alta (2 segundos)
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // if (SIMULAR_ERRO && Math.random() < 0.5) {
  //   return NextResponse.json(
  //     { error: "Erro interno do servidor" },
  //     { status: 500 }
  //   );
  // }

  const { searchParams } = request.nextUrl;

  const paginaRecentes = Number(searchParams.get("paginaRecentes")) || 1;
  const paginaFuturo = Number(searchParams.get("paginaFuturo")) || 1;

  const recentes = paginar(lancamentosRecentes, paginaRecentes);
  const futuros = paginar(lancamentosFuturos, paginaFuturo);

  const secaoRecentes: SecaoExtrato = {
    id: "recentes",
    pagination: {
      atual: Math.max(1, Math.min(paginaRecentes, recentes.total)),
      proxima:
        paginaRecentes < recentes.total
          ? paginaRecentes + 1
          : null,
      total: recentes.total,
    },
    items: recentes.paginados,
  };

  const secaoFuturo: SecaoExtrato = {
    id: "futuro",
    pagination: {
      atual: Math.max(1, Math.min(paginaFuturo, futuros.total)),
      proxima:
        paginaFuturo < futuros.total
          ? paginaFuturo + 1
          : null,
      total: futuros.total,
    },
    items: futuros.paginados,
  };

  const response: ExtratoResponse = {
    data: [secaoRecentes, secaoFuturo],
  };

  return NextResponse.json(response);
}
