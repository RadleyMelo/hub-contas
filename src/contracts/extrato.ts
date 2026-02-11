export interface ItemExtrato {
  id: string;
  tipo: "credito" | "debito";
  descricao: string;
  valor: number;
  data: string;
  categoria: string;
  metodoPagamento: string;
}

export interface Paginacao {
  atual: number;
  proxima: number | null;
  total: number;
}

export interface SecaoExtrato {
  id: "recentes" | "futuro";
  pagination: Paginacao;
  items: ItemExtrato[];
}

export interface ExtratoResponse {
  data: SecaoExtrato[];
}
