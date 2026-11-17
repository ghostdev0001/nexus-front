import type { EstadoPedido, FormaPagamento } from "../types/Pedido.ts";
import type { EstadoDesconto } from "../types/Desconto.ts";

const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const moeda = (valor?: number | null): string =>
  valor == null ? "—" : formatoMoeda.format(valor);

export function data(valor?: string | null): string {
  if (!valor) return "—";
  // Data com hora (ISO): converte para o fuso local antes de exibir.
  if (valor.includes("T")) return new Date(valor).toLocaleDateString("pt-BR");
  const [ano, mes, dia] = valor.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

export function cnpj(valor?: number | string | null): string {
  if (!valor) return "—";
  return String(valor)
    .replace(/\D/g, "")
    .padStart(14, "0")
    .replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

export const NOME_ESTADO_PEDIDO: Record<EstadoPedido, string> = {
  APROVADO: "Aprovado",
  PENDENTE: "Pendente",
  CANCELADO: "Cancelado",
};

export const NOME_PAGAMENTO: Record<FormaPagamento, string> = {
  LIMITE: "Limite de crédito",
  DINHEIRO: "Dinheiro",
  PIX: "PIX",
};

export const NOME_ESTADO_DESCONTO: Record<EstadoDesconto, string> = {
  PENDENTE: "Pendente",
  APROVADA: "Aprovada",
  CANCELADA: "Cancelada",
};
