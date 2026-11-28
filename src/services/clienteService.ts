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

export async function salvar(cliente: Cliente) {
  await fetch('http://localhost:8080/clientes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cliente)
  })
}

export async function editar(cliente: Cliente) {
  await fetch(`http://localhost:8080/clientes/${cliente.cnpj}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cliente)
  })
}

export async function remover(cnpj: string) {
  await fetch(`http://localhost:8080/clientes/${cnpj}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cnpj)
  })
}
