import { useState } from "react";
import { Link } from "react-router";
import type { Gerente } from "../../types/Gerente.ts";
import {
  listarGerentes,
  removerGerente,
} from "../../services/gerenteStorage.ts";

// CPF é salvo como number, então zeros à esquerda se perdem; aqui restauramos e formatamos.
function formatarCpf(cpf: number | string): string {
  return String(cpf)
    .padStart(11, "0")
    .replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

function ListarGerentes() {
  const [gerentes, setGerentes] = useState<Gerente[]>(listarGerentes);
  const [busca, setBusca] = useState("");

  const normalizar = (texto?: string | null): string =>
    (texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

  const termo = normalizar(busca);

  // Filtra por nome (busca vazia mostra todos)
  const filtrados = gerentes.filter((m) => normalizar(m.nome).includes(termo));

  // Função para remover um gerente da lista.
  function handleRemover(gerente: Gerente) {
    if (!confirm(`Remover o gerente "${gerente.nome}"?`)) return;
    removerGerente(gerente.id);
    setGerentes(listarGerentes());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <div className="lista-topo">
          <h1>Gerentes</h1>
          <Link className="botao-principal" to="/gerentes/novo">
            Novo gerente
          </Link>
        </div>

        <div className="campo">
          <label htmlFor="busca-gerente">Buscar</label>
          <input
            id="busca-gerente"
            type="search"
            placeholder="Nome do gerente"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {filtrados.length === 0 ? (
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
                  <th>Email</th>
                  <th>Telefone</th>
                  <th>CPF</th>
                  <th>Criado Em</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((gerente) => (
                  <tr key={gerente.id}>
                    <td>{gerente.nome}</td>
                    <td>{gerente.email}</td>
                    <td>{gerente.telefone}</td>
                    <td>{formatarCpf(gerente.cpf)}</td>
                    <td>
                      {new Date(gerente.criadoEm).toLocaleDateString("pt-BR")}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="botao-remover"
                        onClick={() => handleRemover(gerente)}
                      >
                        Remover
                      </button>
                    </td>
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

export default ListarGerentes;
