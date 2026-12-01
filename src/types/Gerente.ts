export interface Gerente {
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
}

export type NovoGerente = Gerente & {
  senha: string;
};

export type AtualizarGerente = Omit<Gerente, "cpf">;
