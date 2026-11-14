import { useState } from "react";
import type { Cliente } from "../../types/Cliente.ts";
import { listarClientes, removerCliente } from "../../services/clienteStorage.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";

function ListarCliente() {

const [clientes, setClientes] = useState<Cliente[]>(listarClientes);
const [busca, setBusca] = useState("");

const normalizar = (texto?: string | null): string =>
  (texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const termo = normalizar(busca);

const formatarCnpj = (cnpj?: number): string => {
  if (!cnpj) return "—";
  return String(cnpj)
    .padStart(14, "0")
    .replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
};

const formatarMoeda = (valor?: number): string =>
  valor == null
    ? "—"
    : valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const filtrados = clientes.filter(
  (c) =>
    normalizar(c.nome).includes(termo) ||
    normalizar(c.email).includes(termo),
);

function handleRemover(cliente: Cliente) {
  if (!confirm(`Remover o cliente "${cliente.nome}"?`)) return;
  removerCliente(cliente.id);
  setClientes(listarClientes());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Clientes"
          descricao="Consulte, busque e gerencie os clientes da carteira."
          acao={<BotaoLink to="/clientes/novo">Novo cliente</BotaoLink>}
        />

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
                  <th>CNPJ</th>
                  <th>Telefone</th>
                  <th>Email</th>
                  <th>Tipo</th>
                  <th>Limite de crédito</th>
                  <th>Cadastrado em</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>{cliente.nome}</td>
                    <td>{formatarCnpj(cliente.cnpj)}</td>
                    <td>{cliente.telefone || "—"}</td>
                    <td>{cliente.email || "—"}</td>
                    <td>
                      <span className={`etiqueta etiqueta-${cliente.tipo}`}>
                        {cliente.tipo === "vip" ? "VIP" : "Básico"}
                      </span>
                    </td>
                    <td>{formatarMoeda(cliente.limiteCredito)}</td>
                    <td>{new Date(cliente.criadoEm).toLocaleDateString("pt-BR")}</td>
                    <td>
                      <div className="acoes-linha">
                        <BotaoLink variante="secundario" to={`/clientes/${cliente.id}/editar`}>
                          Editar
                        </BotaoLink>
                        <Botao
                          variante="perigo"
                          onClick={() => handleRemover(cliente)}
                        >
                          Remover
                        </Botao>
                      </div>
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
