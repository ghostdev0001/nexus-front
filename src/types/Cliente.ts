export type TipoCliente = "VIP" | "BASICO";

export interface Cliente {
  nome: string;
  email: string;
  telefone: string;
  limite: number;
  cnpj: string
  categoria: TipoCliente;
}