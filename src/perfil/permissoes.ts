import type { Perfil, Permissao } from "../types/Perfil.ts";

/**
 * Regra de negócio de cada perfil. É o único lugar que define quem pode o quê:
 * menus, rotas e botões consultam este mapa através de `usePerfil().pode(...)`.
 */
export const PERMISSOES: Record<Perfil, readonly Permissao[]> = {
  gerente: [
    "cliente:gerenciar",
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
  cliente: [
    "material:listar",
    "pedido:listar",
    "pedido:cadastrar",
    "desconto:listar",
    "desconto:solicitar",
  ],
};

export const NOME_PERFIL: Record<Perfil, string> = {
  cliente: "Cliente",
  gerente: "Gerente",
};

export function temPermissao(perfil: Perfil, permissao: Permissao): boolean {
  return PERMISSOES[perfil].includes(permissao);
}
