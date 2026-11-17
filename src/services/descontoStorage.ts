import type { EstadoDesconto, NovaSolicitacaoDesconto, SolicitacaoDesconto } from "../types/Desconto.ts";
import { aplicarDescontoPedido, buscarPedido } from "./pedidoStorage.ts";

const CHAVE = "nexus:descontos";

export function listarDescontos(): SolicitacaoDesconto[] {
  try {
    const dados = localStorage.getItem(CHAVE);
    return dados ? (JSON.parse(dados) as SolicitacaoDesconto[]) : [];
  } catch {
    return [];
  }
}

function gravar(descontos: SolicitacaoDesconto[]) {
  localStorage.setItem(CHAVE, JSON.stringify(descontos));
}

/** Desconto só vale para pedidos pendentes: pedido aprovado ou cancelado não muda mais de valor. */
export function pedidoAceitaDesconto(pedidoId: string): boolean {
  return buscarPedido(pedidoId)?.estadoPedido === "PENDENTE";
}

/** Um pedido só pode ter uma solicitação ativa (pendente ou aprovada) por vez. */
export function temSolicitacaoAtiva(pedidoId: string, descontos = listarDescontos()): boolean {
  return descontos.some((d) => d.pedidoId === pedidoId && d.estado !== "CANCELADA");
}

export function salvarDesconto(dados: NovaSolicitacaoDesconto): SolicitacaoDesconto {
  if (!pedidoAceitaDesconto(dados.pedidoId)) {
    throw new Error("Só é possível solicitar desconto para pedidos pendentes.");
  }
  if (temSolicitacaoAtiva(dados.pedidoId)) {
    throw new Error("Este pedido já tem uma solicitação de desconto pendente ou aprovada.");
  }
  const desconto: SolicitacaoDesconto = {
    ...dados,
    id: crypto.randomUUID(),
    estado: "PENDENTE",
    criadoEm: new Date().toISOString(),
  };
  gravar([...listarDescontos(), desconto]);
  return desconto;
}

/**
 * Ao aprovar, o percentual solicitado substitui o desconto atual do pedido.
 * Se o pedido já saiu de "pendente" (foi aprovado ou cancelado), a aprovação é recusada.
 */
export function alterarEstadoDesconto(id: string, estado: EstadoDesconto) {
  const descontos = listarDescontos();
  const desconto = descontos.find((d) => d.id === id);
  if (!desconto) return;
  if (estado === "APROVADA" && !pedidoAceitaDesconto(desconto.pedidoId)) {
    throw new Error(
      "O pedido não está mais pendente, então o desconto não pode ser aplicado. Cancele a solicitação.",
    );
  }

  gravar(descontos.map((d) => (d.id === id ? { ...d, estado } : d)));
  if (estado === "APROVADA") {
    aplicarDescontoPedido(desconto.pedidoId, desconto.percentual);
  }
}
