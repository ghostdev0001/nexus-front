export type TipoCliente = "vip" | "basico";

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  tipo: TipoCliente;
  criadoEm: string;
  cnpj: number;
  limiteCredito: number;
}

export type NovoCliente = Omit<Cliente, "id" | "criadoEm">;
