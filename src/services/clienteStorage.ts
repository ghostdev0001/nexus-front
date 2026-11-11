import type { Cliente, NovoCliente } from "../types/Cliente.ts";

const CHAVE = "nexus:clientes";

export function listarClientes(): Cliente[] {
  try {
    const dados = localStorage.getItem(CHAVE);
    return dados ? (JSON.parse(dados) as Cliente[]) : [];
  } catch {
    return [];
  }
}

function gravar(clientes: Cliente[]) {
  localStorage.setItem(CHAVE, JSON.stringify(clientes));
}

export function salvarCliente(dados: NovoCliente): Cliente {
  console.log("Dados recebidos para salvar:", dados);
  console.log("Tipo de cnpj:", typeof dados.cnpj);
  const cliente: Cliente = {
    ...dados,
    id: crypto.randomUUID(),
    criadoEm: new Date().toISOString(),
  };
  gravar([...listarClientes(), cliente]);
  return cliente;
}

export function removerCliente(id: string) {
  gravar(listarClientes().filter((c) => c.id !== id));
}
