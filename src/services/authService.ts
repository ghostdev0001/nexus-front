import type { LoginRequest, LoginResponse } from "../types/Auth.ts";
import { api } from "./api.ts";

export function login(dados: LoginRequest): Promise<LoginResponse> {
  return api<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function logout(): Promise<void> {
  return api<void>("/auth/logout", {
    method: "POST",
  });
}

export function buscarUsuarioAtual(): Promise<LoginResponse> {
  return api<LoginResponse>("/auth/me");
}
