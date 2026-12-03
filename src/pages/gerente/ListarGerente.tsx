import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext.tsx";
import { BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import { listarGerentes } from "../../services/gerenteService.ts";
import type { Gerente } from "../../types/Gerente.ts";

function normalizar(texto?: string | null): string {
  return (texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function formatarCpf(cpf: string): string {
  if (!cpf) return "—";

  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

function ListarGerente() {
  const { usuario } = useAuth();
  const podeCadastrarGerente = usuario?.role === "ADMIN";
  const podeEditarGerente = usuario?.role === "ADMIN";
  const [gerentes, setGerentes] = useState<Gerente[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let componenteAtivo = true;

    listarGerentes()
      .then((dados) => {
        if (componenteAtivo) setGerentes(dados);
      })
      .catch((error: unknown) => {
        if (componenteAtivo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar os gerentes.",
          );
        }
      })
      .finally(() => {
        if (componenteAtivo) setCarregando(false);
      });

    return () => {
      componenteAtivo = false;
    };
  }, []);

  const termo = normalizar(busca);

  const filtrados = gerentes.filter(
    (gerente) =>
      normalizar(gerente.nome).includes(termo) ||
      normalizar(gerente.email).includes(termo) ||
      normalizar(gerente.cpf).includes(termo),
  );

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Gerentes"
          descricao="Consulte e gerencie os usuários com perfil de gerente."
          acao={
            podeCadastrarGerente ? (
              <BotaoLink to="/gerentes/novo">Novo gerente</BotaoLink>
            ) : undefined
          }
        />

        <div className="campo">
          <label htmlFor="busca-gerente">Buscar</label>
          <input
            id="busca-gerente"
            type="search"
            placeholder="Nome, e-mail ou CPF"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>

        {carregando ? (
          <p className="lista-vazia">Carregando gerentes...</p>
        ) : erro ? (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        ) : filtrados.length === 0 ? (
          <p className="lista-vazia">
            {gerentes.length === 0
              ? "Nenhum gerente cadastrado ainda."
              : "Nenhum gerente encontrado para essa busca."}
          </p>
        ) : (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>E-mail</th>
                  {podeEditarGerente && <th aria-label="Ações"></th>}
                </tr>
              </thead>

              <tbody>
                {filtrados.map((gerente) => (
                  <tr key={gerente.cpf}>
                    <td>{gerente.nome}</td>
                    <td>{formatarCpf(gerente.cpf)}</td>
                    <td>{gerente.telefone || "—"}</td>
                    <td>{gerente.email || "—"}</td>
                    {podeEditarGerente && (
                      <td>
                        <div className="acoes-linha">
                          <BotaoLink
                            variante="secundario"
                            to={"/gerentes/" + encodeURIComponent(gerente.cpf) + "/editar"}
                          >
                            Editar
                          </BotaoLink>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default ListarGerente;