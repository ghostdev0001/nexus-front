import type { NovoPedido, Pedido } from "../types/Pedido.ts";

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
  const pedido: Pedido = {
    ...dados,
    id: crypto.randomUUID(),
    criadoEm: new Date().toISOString(),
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

export function alterarEstadoPedido(id: string, estadoPedido: Pedido["estadoPedido"]) {
  gravar(listarPedidos().map((p) => (p.id === id ? { ...p, estadoPedido } : p)));
}
