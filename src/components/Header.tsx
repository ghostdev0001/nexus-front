import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

const menus = [
  {
    id: "clientes",
    titulo: "Clientes",
    links: [
      { to: "/clientes/novo", texto: "Cadastrar cliente" },
      { to: "/clientes", texto: "Listar clientes" },
    ],
  },
  {
    id: "materiais",
    titulo: "Materiais",
    links: [
      { to: "/materiais/novo", texto: "Cadastrar material" },
      { to: "/materiais", texto: "Listar materiais" },
    ],
  },
  {
    id: "gerentes",
    titulo: "Gerentes",
    links: [
      { to: "/gerentes/novo", texto: "Cadastrar gerente" },
      { to: "/gerentes", texto: "Listar gerentes" },
    ],
  },
  {
    id: "pedidos",
    titulo: "Pedido",
    links: [
      { to: "/pedidos/novo", texto: "Cadastrar pedido" },
      { to: "/pedidos", texto: "Listar pedidos" },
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
      </div>

      <nav className="operations" aria-label="Operações" ref={navRef}>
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
                    {menu.links.map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setMenuAberto(null)}
                      >
                        {link.texto}
                      </Link>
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
