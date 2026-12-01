import type {
  AtualizarGerente,
  Gerente,
  NovoGerente,
} from "../types/Gerente.ts";
import { api } from "./api.ts";

export function listarGerentes(): Promise<Gerente[]> {
  return api<Gerente[]>("/gerentes");
}

export function buscarGerente(cpf: string): Promise<Gerente> {
  return api<Gerente>(`/gerentes/${encodeURIComponent(cpf)}`);
}

export function cadastrarGerente(dados: NovoGerente): Promise<Gerente> {
  return api<Gerente>("/gerentes", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function atualizarGerente(
  cpf: string,
  dados: AtualizarGerente,
): Promise<Gerente> {
  return api<Gerente>(`/gerentes/${encodeURIComponent(cpf)}`, {
    method: "PATCH",
    body: JSON.stringify(dados),
  });
}
