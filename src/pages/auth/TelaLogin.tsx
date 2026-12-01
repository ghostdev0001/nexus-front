import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { useAuth } from "../../contexts/AuthContext.tsx";

function TelaLogin() {
  const navigate = useNavigate();
  const { entrar } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      await entrar({ email: email.trim(), senha });
      navigate("/", { replace: true });
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível realizar o login.",
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="pagina-login">
      <form
        className="cartao-login"
        onSubmit={handleSubmit}
        aria-busy={carregando}
      >
        <div className="login-marca">
          <img src="/logo-nexus.png" alt="Nexus" width="168" height="60" />
        </div>

        <CabecalhoPagina
          titulo="Entrar"
          descricao="Acesse sua conta para continuar."
        />

        <div className="campos-login">
          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby={erro ? "login-erro" : undefined}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              aria-describedby={erro ? "login-erro" : undefined}
              required
            />
          </div>
        </div>

        {erro && (
          <p id="login-erro" className="login-erro" role="alert">
            {erro}
          </p>
        )}

        <div className="acoes-login">
          <Botao type="submit" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default TelaLogin;
