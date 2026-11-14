export type EstadoDesconto = "PENDENTE" | "APROVADA" | "CANCELADA";

export interface SolicitacaoDesconto {
  id: string;
  pedidoId: string;
  nomeCliente: string;
  valorPedido: number;
  percentual: number;
  motivo: string;
  estado: EstadoDesconto;
  criadoEm: string;
}

export type NovaSolicitacaoDesconto = Omit<SolicitacaoDesconto, "id" | "criadoEm" | "estado">;
