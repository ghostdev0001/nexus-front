import { useState } from "react";
import { Link } from "react-router";
import type { Cliente } from "../../types/Cliente.ts";
import { listarClientes, removerCliente } from "../../services/clienteStorage.ts";


// Componente para listar clientes
function ListarCliente() {

// Estado para armazenar a lista de clientes e o termo de busca
const [clientes, setClientes] = useState<Cliente[]>(listarClientes);
const [busca, setBusca] = useState("");

// Tira acentos, espaços e deixa minúsculo ("  José " -> "jose")
const normalizar = (texto?: string | null): string =>
  (texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const termo = normalizar(busca);

// Filtra por nome ou e-mail (busca vazia mostra todos)
const filtrados = clientes.filter(
  (c) =>
    normalizar(c.nome).includes(termo) ||
    normalizar(c.email).includes(termo),
);


// Função para remover um cliente da lista.
function handleRemover(cliente: Cliente) {
  if (!confirm(`Remover o cliente "${cliente.nome}"?`)) return;
  removerCliente(cliente.id);
  setClientes(listarClientes());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <div className="lista-topo">
          <h1>Clientes</h1>
          <Link className="botao-principal" to="/clientes/novo">
            Novo cliente
          </Link>
        </div>

        <div className="campo">
          <label htmlFor="busca-cliente">Buscar</label>
          <input
            id="busca-cliente"
            type="search"
            placeholder="Nome ou email"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {filtrados.length === 0 ? (
          <p className="lista-vazia">
            {clientes.length === 0
              ? "Nenhum cliente cadastrado ainda."
              : "Nenhum cliente encontrado para essa busca."}
          </p>
        ) : (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Telefone</th>
                  <th>Email</th>
                  <th>Tipo</th>
                  <th>Cadastrado em</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>{cliente.nome}</td>
                    <td>{cliente.telefone || "—"}</td>
                    <td>{cliente.email || "—"}</td>
                    <td>
                      <span className={`etiqueta etiqueta-${cliente.tipo}`}>
                        {cliente.tipo === "vip" ? "VIP" : "Básico"}
                      </span>
                    </td>
                    <td>{new Date(cliente.criadoEm).toLocaleDateString("pt-BR")}</td>
                    <td>
                      <button
                        type="button"
                        className="botao-remover"
                        onClick={() => handleRemover(cliente)}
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

export default ListarCliente;
