import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";

import type { LoginRequest, LoginResponse } from "../types/Auth.ts";
import {
  buscarUsuarioAtual,
  login as autenticar,
  logout as encerrarSessao,
} from "../services/authService.ts";

interface AuthContextValue {
  usuario: LoginResponse | null;
  carregandoSessao: boolean;
  entrar: (dados: LoginRequest) => Promise<void>;
  sair: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [usuario, setUsuario] = useState<LoginResponse | null>(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);

  useEffect(() => {
    let componenteAtivo = true;

    buscarUsuarioAtual()
      .then((resposta) => {
        if (componenteAtivo) setUsuario(resposta);
      })
      .catch(() => {
        // Sem sessão ou com a API indisponível, a interface inicia como visitante.
        if (componenteAtivo) setUsuario(null);
      })
      .finally(() => {
        if (componenteAtivo) setCarregandoSessao(false);
      });

    return () => {
      componenteAtivo = false;
    };
  }, []);

  async function entrar(dados: LoginRequest) {
    const resposta = await autenticar(dados);
    setUsuario(resposta);
  }

  async function sair() {
    await encerrarSessao();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, carregandoSessao, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }

  return contexto;
}
