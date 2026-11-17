import type { PercentualSolicitavel } from "../utils/desconto.ts";

export type EstadoDesconto = "PENDENTE" | "APROVADA" | "CANCELADA";

export interface SolicitacaoDesconto {
  id: string;
  pedidoId: string;
  nomeCliente: string;
  /** Valor bruto do pedido (sem desconto). */
  valorPedido: number;
  percentual: PercentualSolicitavel;
  motivo: string;
  estado: EstadoDesconto;
  criadoEm: string;
}

export type NovaSolicitacaoDesconto = Omit<SolicitacaoDesconto, "id" | "criadoEm" | "estado">;
