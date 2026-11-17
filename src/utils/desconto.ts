import type { TipoCliente } from "../types/Cliente.ts";

export type PercentualSolicitavel = 5 | 10 | 15;

export const PERCENTUAIS_POR_TIPO: Record<TipoCliente, readonly PercentualSolicitavel[]> = {
  basico: [5, 10],
  vip: [10, 15],
};

export function descontoPadrao(tipo: TipoCliente): number {
  return tipo === "vip" ? 5 : 0;
}

export function percentuaisDisponiveis(
  tipo: TipoCliente,
  percentualAtual: number,
): PercentualSolicitavel[] {
  return PERCENTUAIS_POR_TIPO[tipo].filter((p) => p > percentualAtual);
}

export function aplicarDesconto(valor: number, percentual: number): number {
  return Math.round(valor * (100 - percentual)) / 100;
}
