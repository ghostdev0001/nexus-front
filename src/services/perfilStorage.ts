import type { Perfil } from "../types/Perfil.ts";

const CHAVE = "nexus:perfil";

export function lerPerfil(): Perfil {
  try {
    return localStorage.getItem(CHAVE) === "vendedor" ? "vendedor" : "gerente";
  } catch {
    return "gerente";
  }
}

export function gravarPerfil(perfil: Perfil) {
  try {
    localStorage.setItem(CHAVE, perfil);
  } catch {
    // Sem storage disponível: o perfil vale só até recarregar a página.
  }
}
