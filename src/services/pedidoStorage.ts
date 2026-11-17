import type { NovoPedido, Pedido } from "../types/Pedido.ts";
import { aplicarDesconto } from "../utils/desconto.ts";

const CHAVE = "nexus:pedidos";

export function listarPedidos(): Pedido[] {
  try {
    const dados = localStorage.getItem(CHAVE);
    return dados ? (JSON.parse(dados) as Pedido[]) : [];
  } catch {
    return [];
  }
}

function gravar(pedidos: Pedido[]) {
  localStorage.setItem(CHAVE, JSON.stringify(pedidos));
}

export function salvarPedido(dados: NovoPedido): Pedido {
  const agora = new Date().toISOString();
  const pedido: Pedido = {
    ...dados,
    id: crypto.randomUUID(),
    dataEmissao: agora,
    criadoEm: agora,
  };
  gravar([...listarPedidos(), pedido]);
  return pedido;
}

export function removerPedido(id: string) {
  gravar(listarPedidos().filter((p) => p.id !== id));
}

export function buscarPedido(id: string): Pedido | undefined {
  return listarPedidos().find((p) => p.id === id);
}

/** Substitui o desconto do pedido (não soma) e recalcula o valor final. */
export function aplicarDescontoPedido(id: string, percentualDesconto: number) {
  gravar(
    listarPedidos().map((p) =>
      p.id === id
        ? { ...p, percentualDesconto, valorTotal: aplicarDesconto(p.valorBruto, percentualDesconto) }
        : p,
    ),
  );
}

export function alterarEstadoPedido(id: string, estadoPedido: Pedido["estadoPedido"]) {
  gravar(listarPedidos().map((p) => (p.id === id ? { ...p, estadoPedido } : p)));
}
