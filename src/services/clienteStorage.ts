import type { Cliente } from "../types/Cliente.ts";

export async function listarClientes(): Promise<Cliente[]> {
  try {
    const res = await fetch('http://localhost:8080/clientes');
    const dados = await res.json()
    return dados;
  } catch (e) {
    console.error(e)
  }
}

export async function gravar(clientes: Cliente) {
  const res = await fetch('http://localhost:8080/clientes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ clientes })
  })
}

export function removerCliente(id: string) {
}

export function buscarCliente(id: string): Cliente | any {

}

export function atualizarCliente(id: string, dados: Cliente) {
}
