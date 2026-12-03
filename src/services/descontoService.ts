import type { EstadoDesconto } from "../types/Desconto.ts";
import { api, listar } from "./api.ts";

/** A API aceita no máximo 10% de desconto por solicitação. */
export const PERCENTUAIS_DESCONTO = [5, 10] as const;
export type PercentualDesconto = (typeof PERCENTUAIS_DESCONTO)[number];

export interface Solicitacao {
  id: number;
  clienteNome: string;
  gerenteNome: string;
  pedidoId: number;
  desconto: number;
  justificativa: string;
  estadoSolicitacao: EstadoDesconto;
  dataDecisao: string | null;
}

export interface NovaSolicitacao {
  clienteNome: string;
  gerenteNome: string;
  pedidoId: number;
  desconto: PercentualDesconto;
  justificativa: string;
}

/** Data e hora local no formato do LocalDateTime do Java (sem fuso). */
function agoraLocal(): string {
  const d = new Date();
  const dois = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}` +
    `T${dois(d.getHours())}:${dois(d.getMinutes())}:${dois(d.getSeconds())}`
  );
}

export function listarDescontos(): Promise<Solicitacao[]> {
  return listar<Solicitacao>("/solicitacoes");
}

export function salvar(solicitacao: NovaSolicitacao): Promise<Solicitacao> {
  return api<Solicitacao>("/solicitacoes", {
    method: "POST",
    body: JSON.stringify({ ...solicitacao, estadoSolicitacao: "PENDENTE" }),
  });
}

/** Aprova ou cancela a solicitação, registrando a data da decisão. */
export function decidir(
  id: number,
  estadoSolicitacao: Exclude<EstadoDesconto, "PENDENTE">,
): Promise<Solicitacao> {
  const dataDecisao = agoraLocal();

  if (estadoSolicitacao === "APROVADA") {
    return api<Solicitacao>(`/solicitacoes/${id}/aprovar`, {
      method: "PATCH",
      body: JSON.stringify({ dataDecisao }),
    });
  }

  return api<Solicitacao>(`/solicitacoes/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ estadoSolicitacao, dataDecisao }),
  });
}

/** Um pedido só pode ter uma solicitação ativa (pendente ou aprovada) por vez. */
export function temSolicitacaoAtiva(pedidoId: number, descontos: Solicitacao[]): boolean {
  return descontos.some((d) => d.pedidoId === pedidoId && d.estadoSolicitacao !== "CANCELADA");
}
