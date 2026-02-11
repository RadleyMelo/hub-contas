"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExtratoResponse, ItemExtrato } from "@/contracts/extrato";
import ExtratoSkeleton from "./ExtratoSkeleton";
import ExtratoError from "./ExtratoError";
import ExtratoEmpty from "./ExtratoEmpty";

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
    <div className="extrato-card">
      <div className="extrato-sticky">
        <div className="extrato-title">
          <h2>Lançamentos</h2>
        </div>

        {!loading && !error && (
          <div className="extrato-tabs">
            <button
              onClick={() => setActiveTab("recentes")}
              className={`tab-btn ${activeTab === "recentes" ? "tab-btn-active" : ""}`}
            >
              Recentes
            </button>
            <button
              onClick={() => setActiveTab("futuro")}
              className={`tab-btn ${activeTab === "futuro" ? "tab-btn-active" : ""}`}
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
          <div className="extrato-list">
            {currentTab.items.length === 0 && <ExtratoEmpty />}

            {currentTab.items.map((item) => (
              <div key={item.id} className="extrato-item">
                <div className="item-icon">
                  {getCategoryIcon(item.categoria)}
                </div>
                <div className="item-info">
                  <p className="item-descricao">
                    {item.descricao}
                  </p>
                  <p className="item-data">
                    {formatDate(item.data)} · {item.metodoPagamento}
                  </p>
                </div>
                <span className={`item-valor ${item.tipo === "credito" ? "item-valor-credito" : "item-valor-debito"}`}>
                  {item.tipo === "credito" ? "+" : "-"} R$ {formatCurrency(item.valor)}
                </span>
              </div>
            ))}
          </div>

          {currentTab.hasMore && (
            <div ref={sentinelRef} className="spinner-container">
              <div className="spinner" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
