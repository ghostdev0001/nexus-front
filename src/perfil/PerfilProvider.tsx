import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { Perfil, Permissao } from "../types/Perfil.ts";
import { gravarPerfil, lerPerfil } from "../services/perfilStorage.ts";
import { temPermissao } from "./permissoes.ts";
import { PerfilContext } from "./PerfilContext.ts";

function PerfilProvider({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState<Perfil>(lerPerfil);

  const alterarPerfil = useCallback((novo: Perfil) => {
    gravarPerfil(novo);
    setPerfil(novo);
  }, []);

  const valor = useMemo(
    () => ({
      perfil,
      alterarPerfil,
      pode: (permissao: Permissao) => temPermissao(perfil, permissao),
    }),
    [perfil, alterarPerfil],
  );

  return <PerfilContext.Provider value={valor}>{children}</PerfilContext.Provider>;
}

export default PerfilProvider;
