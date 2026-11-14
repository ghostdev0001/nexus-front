import { createContext, useContext } from "react";
import type { Perfil, Permissao } from "../types/Perfil.ts";

export interface PerfilContextValor {
  perfil: Perfil;
  alterarPerfil: (perfil: Perfil) => void;
  pode: (permissao: Permissao) => boolean;
}

export const PerfilContext = createContext<PerfilContextValor | null>(null);

export function usePerfil(): PerfilContextValor {
  const valor = useContext(PerfilContext);
  if (!valor) throw new Error("usePerfil precisa estar dentro de <PerfilProvider>.");
  return valor;
}
