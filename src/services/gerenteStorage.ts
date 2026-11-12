import type { Gerente, NovoGerente } from "./../types/Gerente";

const CHAVE = "nexus:gerentes";

export function listarGerentes(): Gerente[] {
  try {
    const dados = localStorage.getItem(CHAVE);
    return dados ? (JSON.parse(dados) as Gerente[]) : [];
  } catch {
    return [];
  }
}

function gravar(gerentes: Gerente[]) {
  localStorage.setItem(CHAVE, JSON.stringify(gerentes));
}

export function salvarGerente(dados: NovoGerente): Gerente {
  const gerente: Gerente = {
    ...dados,
    id: crypto.randomUUID(),
    criadoEm: new Date().toISOString(),
  };
  gravar([...listarGerentes(), gerente]);
  return gerente;
}

export function removerGerente(id: string) {
  gravar(listarGerentes().filter((g) => g.id !== id));
}
