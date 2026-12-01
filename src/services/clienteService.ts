import type { Cliente } from "../types/Cliente.ts";
import { api } from "../services/api.ts"

export async function listarClientes(): Promise<Cliente[]> {
  try {
    return (await api<Cliente[]>("/clientes")) ?? [];
  } catch (e) {
    console.error(e)
  }
}

export async function salvar(cliente: Cliente): Promise<Cliente> {
  return api<Cliente>("/clientes", {
    method: "POST",
    body: JSON.stringify(cliente),
  });
}

export async function editar(cliente: Cliente): Promise<Cliente> {
  return api<Cliente>(`/clientes/${cliente.cnpj}`, {
    method: "PATCH",
    body: JSON.stringify(cliente),
  });
}

export async function r(cnpj: string): Promise<void> {
  await api<void>(`/clientes/${cnpj}`, {
    method: "DELETE",
  });
}