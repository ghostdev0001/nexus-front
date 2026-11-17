import type { NovoVendedor, Vendedor } from "../types/Vendedor.ts";

const CHAVE = "nexus:vendedores";

export function listarVendedores(): Vendedor[] {
  try {
    const dados = localStorage.getItem(CHAVE);
    return dados ? (JSON.parse(dados) as Vendedor[]) : [];
  } catch {
    return [];
  }
}

function gravar(vendedores: Vendedor[]) {
  localStorage.setItem(CHAVE, JSON.stringify(vendedores));
}

export function salvarVendedor(dados: NovoVendedor): Vendedor {
  const vendedor: Vendedor = {
    ...dados,
    id: crypto.randomUUID(),
    criadoEm: new Date().toISOString(),
  };
  gravar([...listarVendedores(), vendedor]);
  return vendedor;
}

export function removerVendedor(id: string) {
  gravar(listarVendedores().filter((v) => v.id !== id));
}
