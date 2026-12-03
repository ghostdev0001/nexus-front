export type Role = "ADMIN" | "GERENTE" | "VENDEDOR";

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  nome: string;
  email: string;
  role: Role;
}
