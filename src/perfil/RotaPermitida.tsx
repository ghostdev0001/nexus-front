import type { ReactNode } from "react";
import { Navigate } from "react-router";
import type { Permissao } from "../types/Perfil.ts";
import { usePerfil } from "./PerfilContext.ts";

interface RotaPermitidaProps {
  permissao: Permissao;
  children: ReactNode;
}

function RotaPermitida({ permissao, children }: RotaPermitidaProps) {
  const { pode } = usePerfil();
  return pode(permissao) ? children : <Navigate to="/" replace />;
}

export default RotaPermitida;
