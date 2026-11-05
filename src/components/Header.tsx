import { Link } from "react-router";

function Header() {
  return (
    <header>
      <div className="header-top">
        <Link className="brand-logo" to="/" aria-label="Nexus — página inicial">
          <img src="/logo-nexus.png" alt="Nexus" />
        </Link>

        <nav aria-label="Acesso">
          <Link className="botao-login" to="/">
            Login
          </Link>

          <Link className="botao-cadastro" to="/">
            Cadastre-se
          </Link>
        </nav>
      </div>

      <nav className="operations" aria-label="Operações">
        <details className="operations-menu">
          <summary>Operações</summary>

          <div className="dropdown">
            <details>
              <summary>Clientes</summary>
              <Link to="/clientes/novo">Cadastrar cliente</Link>
              <Link to="/clientes">Listar clientes</Link>
            </details>

            <details>
              <summary>Materiais</summary>
              <Link to="/materiais/novo">Cadastrar material</Link>
              <Link to="/materiais">Listar materiais</Link>
            </details>
          </div>
        </details>
      </nav>
    </header>
  );
}

export default Header;
