import type { EstadoDesconto, NovaSolicitacaoDesconto, SolicitacaoDesconto } from "../types/Desconto.ts";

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

export function salvarDesconto(dados: NovaSolicitacaoDesconto): SolicitacaoDesconto {
  const desconto: SolicitacaoDesconto = {
    ...dados,
    id: crypto.randomUUID(),
    estado: "PENDENTE",
    criadoEm: new Date().toISOString(),
  };
  gravar([...listarDescontos(), desconto]);
  return desconto;
}

export function alterarEstadoDesconto(id: string, estado: EstadoDesconto) {
  gravar(listarDescontos().map((d) => (d.id === id ? { ...d, estado } : d)));
}
