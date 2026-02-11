"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExtratoResponse, ItemExtrato } from "@/contracts/extrato";
import ExtratoSkeleton from "./ExtratoSkeleton";
import ExtratoError from "./ExtratoError";

type Tab = "recentes" | "futuro";

interface TabState {
  items: ItemExtrato[];
  currentPage: number;
  hasMore: boolean;
}

const MAX_RETRIES = 3;

export default function ExtratoCard() {
  const [activeTab, setActiveTab] = useState<Tab>("recentes");
  const [tabs, setTabs] = useState<Record<Tab, TabState>>({
    recentes: { items: [], currentPage: 0, hasMore: true },
    futuro: { items: [], currentPage: 0, hasMore: true },
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchPage = useCallback(async (tab: Tab, page: number) => {
    const paramKey = tab === "recentes" ? "paginaRecentes" : "paginaFuturo";
    const res = await fetch(`/api/extrato?${paramKey}=${page}`);
    if (!res.ok) throw new Error("Erro na API");
    const json: ExtratoResponse = await res.json();
    const secao = json.data.find((s) => s.id === tab);
    return secao ?? null;
  }, []);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [recentes, futuro] = await Promise.all([
        fetchPage("recentes", 1),
        fetchPage("futuro", 1),
      ]);
      setTabs({
        recentes: {
          items: recentes?.items ?? [],
          currentPage: 1,
          hasMore: recentes?.pagination.proxima !== null,
        },
        futuro: {
          items: futuro?.items ?? [],
          currentPage: 1,
          hasMore: futuro?.pagination.proxima !== null,
        },
      });
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [fetchPage]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const handleRetry = () => {
    if (retryCount < MAX_RETRIES) {
      setRetryCount((prev) => prev + 1);
      loadInitial();
    }
  };

  const loadMore = useCallback(async () => {
    const tab = tabs[activeTab];
    if (!tab.hasMore || loadingMore) return;

    setLoadingMore(true);
    try {
      const nextPage = tab.currentPage + 1;
      const secao = await fetchPage(activeTab, nextPage);
      if (secao) {
        setTabs((prev) => ({
          ...prev,
          [activeTab]: {
            items: [...prev[activeTab].items, ...secao.items],
            currentPage: nextPage,
            hasMore: secao.pagination.proxima !== null,
          },
        }));
      }
    } catch {
      // Silently fail on infinite scroll errors
    } finally {
      setLoadingMore(false);
    }
  }, [activeTab, tabs, loadingMore, fetchPage]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  const currentTab = tabs[activeTab];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  };

  const formatCurrency = (valor: number) => {
    return valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  };

  const getCategoryIcon = (categoria: string) => {
    const icons: Record<string, string> = {
      alimentacao: "🛒",
      salario: "💰",
      entretenimento: "🎬",
      moradia: "🏠",
      transporte: "🚗",
      transferencia: "↔️",
      saude: "💊",
      "renda-extra": "💼",
      financiamento: "📋",
      seguro: "🛡️",
      imposto: "📑",
    };
    return icons[categoria] || "📌";
  };

  return (
    <div className="bg-white rounded-t-xl shadow-sm border border-gray-100 min-h-screen">
      <div className="sticky top-0 z-10 bg-white rounded-t-xl border-b border-gray-100">
        <div className="px-4 pt-4 pb-2">
          <h2 className="text-lg font-bold text-gray-900">Lançamentos</h2>
        </div>

        {!loading && !error && (
          <div className="flex">
            <button
              onClick={() => setActiveTab("recentes")}
              className={`flex-1 py-3 text-sm font-semibold text-center transition ${
                activeTab === "recentes"
                  ? "text-gray-900 border-b-2 border-gray-900"
                  : "text-gray-400"
              }`}
            >
              Recentes
            </button>
            <button
              onClick={() => setActiveTab("futuro")}
              className={`flex-1 py-3 text-sm font-semibold text-center transition ${
                activeTab === "futuro"
                  ? "text-gray-900 border-b-2 border-gray-900"
                  : "text-gray-400"
              }`}
            >
              Futuros
            </button>
          </div>
        )}
      </div>

      {loading && <ExtratoSkeleton />}

      {error && !loading && (
        <ExtratoError
          retriesLeft={MAX_RETRIES - retryCount}
          onRetry={handleRetry}
        />
      )}

      {!error && !loading && (
        <>
          <div className="divide-y divide-gray-50">
            {currentTab.items.length === 0 && (
              <div className="py-8 text-center text-gray-400 text-sm">
                Nenhum lançamento encontrado
              </div>
            )}

            {currentTab.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-lg shrink-0">
                  {getCategoryIcon(item.categoria)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {item.descricao}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatDate(item.data)} · {item.metodoPagamento}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold whitespace-nowrap ${
                    item.tipo === "credito" ? "text-green-600" : "text-gray-900"
                  }`}
                >
                  {item.tipo === "credito" ? "+" : "-"} R$ {formatCurrency(item.valor)}
                </span>
              </div>
            ))}
          </div>

          {currentTab.hasMore && (
            <div ref={sentinelRef} className="flex justify-center py-6">
              <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
