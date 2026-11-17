import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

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

function Header() {
  const [menuAberto, setMenuAberto] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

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
          Área do gerente
        </span>
      </div>

      <nav className="operations" aria-label="Menu principal" ref={navRef}>
        <ul className="menu-horizontal">
          {menus.map((menu) => {
            const aberto = menuAberto === menu.id;
            return (
              <li key={menu.id} className="menu-item">
                <button
                  type="button"
                  className="menu-botao"
                  aria-expanded={aberto}
                  aria-controls={`submenu-${menu.id}`}
                  onClick={() => setMenuAberto(aberto ? null : menu.id)}
                >
                  {menu.titulo}
                  <span className="menu-seta" aria-hidden="true">
                    ▾
                  </span>
                </button>

                {aberto && (
                  <div id={`submenu-${menu.id}`} className="dropdown">
                    {menu.grupos.map((grupo, indice) => (
                      <div key={grupo.titulo ?? indice} className="dropdown-grupo">
                        {grupo.titulo && (
                          <span className="dropdown-titulo">{grupo.titulo}</span>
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
