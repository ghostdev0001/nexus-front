import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Botao, BotaoLink } from "../design/index.ts";
import { useAuth } from "../contexts/AuthContext.tsx";
import type { Role } from "../types/Auth.ts";

interface LinkMenu {
  to: string;
  texto: string;
}

interface GrupoMenu {
  titulo?: string;
  links: LinkMenu[];
}

interface Menu {
  id: string;
  titulo: string;
  grupos: GrupoMenu[];
}

const menus: Menu[] = [
  {
    id: "clientes",
    titulo: "Clientes",
    grupos: [
      {
        links: [
          { to: "/clientes/novo", texto: "Cadastrar cliente" },
          { to: "/clientes", texto: "Listar clientes" },
        ],
      },
    ],
  },
  {
    id: "gerentes",
    titulo: "Gerentes",
    grupos: [
      {
        links: [
          { to: "/gerentes/novo", texto: "Cadastrar gerente" },
          { to: "/gerentes", texto: "Listar gerentes" },
        ],
      },
    ],
  },
  {
    id: "materiais",
    titulo: "Materiais",
    grupos: [
      {
        links: [
          { to: "/materiais/novo", texto: "Cadastrar material" },
          { to: "/materiais", texto: "Listar materiais" },
        ],
      },
    ],
  },
  {
    id: "pedidos",
    titulo: "Pedidos",
    grupos: [
      {
        links: [
          { to: "/pedidos/novo", texto: "Cadastrar pedido" },
          { to: "/pedidos", texto: "Listar pedidos" },
        ],
      },
      {
        titulo: "Descontos",
        links: [
          { to: "/descontos/novo", texto: "Solicitar desconto" },
          { to: "/descontos", texto: "Listar solicitações" },
        ],
      },
    ],
  },
];

function menusPorRole(role: Role | undefined): Menu[] {
  if (!role) return [];

  return menus
    .map((menu) => ({
      ...menu,
      grupos: menu.grupos
        .map((grupo) => ({
          ...grupo,
          links: grupo.links.filter((link) => {
            if (link.to === "/gerentes/novo") return role === "ADMIN";
            if (link.to === "/materiais/novo") return role !== "VENDEDOR";
            return true;
          }),
        }))
        .filter((grupo) => grupo.links.length > 0),
    }))
    .filter((menu) => menu.grupos.length > 0);
}

function Header() {
  const [menuAberto, setMenuAberto] = useState<string | null>(null);
  const [erroLogout, setErroLogout] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const { usuario, sair, carregandoSessao } = useAuth();
  const menusVisiveis = menusPorRole(usuario?.role);

  async function handleLogout() {
    setErroLogout("");
    try {
      await sair();
      navigate("/login", { replace: true });
    } catch {
      setErroLogout("Não foi possível encerrar a sessão.");
    }
  }

  useEffect(() => {
    if (!menuAberto) return;

    function fecharAoClicarFora(evento: MouseEvent) {
      if (!navRef.current?.contains(evento.target as Node)) {
        setMenuAberto(null);
      }
    }

    function fecharComEsc(evento: KeyboardEvent) {
      if (evento.key === "Escape") setMenuAberto(null);
    }

    document.addEventListener("mousedown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEsc);
    return () => {
      document.removeEventListener("mousedown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEsc);
    };
  }, [menuAberto]);

  return (
    <header>
      <div className="header-top">
        <Link className="brand-logo" to="/" aria-label="Nexus — página inicial">
          <img src="/logo-nexus.png" alt="Nexus" />
        </Link>
        <span className="brand-descricao">
          {usuario?.role === "ADMIN"
            ? "Área administrativa"
            : usuario?.role === "VENDEDOR"
              ? "Área do vendedor"
              : "Área do gerente"}
        </span>

        <div className="header-sessao">
          {carregandoSessao ? (
            <span className="header-verificando" role="status">
              Verificando sessão...
            </span>
          ) : usuario ? (
            <>
              <span className="header-boas-vindas">
                Bem-vindo, {usuario.nome}
              </span>
              <Botao variante="secundario" onClick={handleLogout}>
                Sair
              </Botao>
            </>
          ) : (
            <>

              <BotaoLink to="/login" variante="principal">
                Entrar
              </BotaoLink>
            </>
          )}
          {erroLogout && (
            <span className="header-erro-logout" role="alert">
              {erroLogout}
            </span>
          )}
        </div>
      </div>

      <nav className="operations" aria-label="Menu principal" ref={navRef}>
        <ul className="menu-horizontal">
          {menusVisiveis.map((menu) => {
            const aberto = menuAberto === menu.id;
            const submenuId = "submenu-" + menu.id;

            return (
              <li key={menu.id} className="menu-item">
                <button
                  type="button"
                  className="menu-botao"
                  aria-expanded={aberto}
                  aria-controls={submenuId}
                  onClick={() => setMenuAberto(aberto ? null : menu.id)}
                >
                  {menu.titulo}
                  <span className="menu-seta" aria-hidden="true">
                    ▾
                  </span>
                </button>

                {aberto && (
                  <div id={submenuId} className="dropdown">
                    {menu.grupos.map((grupo, indice) => (
                      <div
                        key={grupo.titulo ?? indice}
                        className="dropdown-grupo"
                      >
                        {grupo.titulo && (
                          <span className="dropdown-titulo">
                            {grupo.titulo}
                          </span>
                        )}
                        {grupo.links.map((link) => (
                          <Link
                            key={link.to}
                            to={link.to}
                            onClick={() => setMenuAberto(null)}
                          >
                            {link.texto}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

export default Header;
