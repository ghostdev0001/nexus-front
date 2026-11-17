import type { Perfil, Permissao } from "../types/Perfil.ts";

export const PERMISSOES: Record<Perfil, readonly Permissao[]> = {
  gerente: [
    "cliente:gerenciar",
    "vendedor:gerenciar",
    "material:listar",
    "material:gerenciar",
    "pedido:listar",
    "pedido:cadastrar",
    "pedido:alterarEstado",
    "pedido:remover",
    "desconto:listar",
    "desconto:solicitar",
    "desconto:avaliar",
    "gerente:gerenciar",
  ],
  vendedor: [
    "cliente:gerenciar",
    "material:listar",
    "pedido:listar",
    "pedido:cadastrar",
    "desconto:listar",
    "desconto:solicitar",
  ],
};

export const NOME_PERFIL: Record<Perfil, string> = {
  vendedor: "Vendedor",
  gerente: "Gerente",
};

export function temPermissao(perfil: Perfil, permissao: Permissao): boolean {
  return PERMISSOES[perfil].includes(permissao);
}
