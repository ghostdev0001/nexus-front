export interface Gerente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  cpf: number;
  criadoEm: string;
}

export type NovoGerente = Omit<Gerente, "id" | "criadoEm">;
