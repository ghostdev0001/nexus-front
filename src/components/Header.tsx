import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { Permissao } from "../types/Perfil.ts";
import { usePerfil } from "../perfil/PerfilContext.ts";
import AlternarPerfil from "./AlternarPerfil.tsx";

interface LinkMenu {
  to: string;
  texto: string;
  permissao: Permissao;
}

interface Menu {
  id: string;
  titulo: string;
  links: LinkMenu[];
}

const menus: Menu[] = [
  {
    id: "clientes",
    titulo: "Clientes",
    links: [
      { to: "/clientes/novo", texto: "Cadastrar cliente", permissao: "cliente:gerenciar" },
      { to: "/clientes", texto: "Listar clientes", permissao: "cliente:gerenciar" },
    ],
  },
  {
    id: "materiais",
    titulo: "Materiais",
    links: [
      { to: "/materiais/novo", texto: "Cadastrar material", permissao: "material:gerenciar" },
      { to: "/materiais", texto: "Listar materiais", permissao: "material:listar" },
    ],
  },
  {
    id: "pedidos",
    titulo: "Pedidos",
    links: [
      { to: "/pedidos/novo", texto: "Cadastrar pedido", permissao: "pedido:cadastrar" },
      { to: "/pedidos", texto: "Listar pedidos", permissao: "pedido:listar" },
    ],
  },
  {
    id: "descontos",
    titulo: "Descontos",
    links: [
      { to: "/descontos/novo", texto: "Nova solicitação", permissao: "desconto:solicitar" },
      { to: "/descontos", texto: "Listar solicitações", permissao: "desconto:listar" },
    ],
  },
  {
    id: "gerentes",
    titulo: "Gerentes",
    links: [
      { to: "/gerentes/novo", texto: "Cadastrar gerente", permissao: "gerente:gerenciar" },
      { to: "/gerentes", texto: "Listar gerentes", permissao: "gerente:gerenciar" },
    ],
  },
];

function Header() {
  const [menuAberto, setMenuAberto] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const { perfil, pode } = usePerfil();

  const menusVisiveis = menus
    .map((menu) => ({ ...menu, links: menu.links.filter((link) => pode(link.permissao)) }))
    .filter((menu) => menu.links.length > 0);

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
          Área do {perfil}
        </span>
        <AlternarPerfil />
      </div>

      <nav className="operations" aria-label="Menu principal" ref={navRef}>
        <ul className="menu-horizontal">
          {menusVisiveis.map((menu) => {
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
