export interface Vendedor {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  cpf: number;
  criadoEm: string;
}

export type NovoVendedor = Omit<Vendedor, "id" | "criadoEm">;
