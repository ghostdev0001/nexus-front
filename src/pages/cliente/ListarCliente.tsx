import { useEffect, useState } from "react";
import type { Cliente } from "../../types/Cliente.ts";
import { listarClientes } from "../../services/clienteService.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";

function ListarCliente() {

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState("");
  useEffect(() => {
    async function carregar() {
      try {
        const dados = await listarClientes();
        setClientes(dados);
      } catch (e) {
        console.error(e)
      }
    }
    carregar();
  }, []);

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
                  <tr key={cliente.cnpj}>
                    <td>{cliente.nome}</td>
                    <td>{cliente.telefone}</td>
                    <td>{cliente.email}</td>
                    <td>
                      <span className={`etiqueta etiqueta-${cliente.categoria}`}>
                      </span>
                    </td>
                    <td>{formatarMoeda(cliente.limite)}</td>
                    <td>
                      <div className="acoes-linha">
                        <BotaoLink variante="secundario" to={""}>
                          Editar
                        </BotaoLink>
                        <Botao
                          variante="perigo"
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
