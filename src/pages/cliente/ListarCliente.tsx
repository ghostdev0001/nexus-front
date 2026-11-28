import { useEffect, useState } from "react";
import type { Cliente } from "../../types/Cliente.ts";
import { listarClientes, remover } from "../../services/clienteService.ts";
import { BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import { formatarCnpj, formatarMoeda, formatarTelefone } from "../../utils/formatar.ts";

function ListarCliente() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState("");

  async function carregar() {
    try {
      const dados = await listarClientes();
      setClientes(dados);
    } catch (e) {
      console.error(e)
    }
  }
  carregar();

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Clientes"
          descricao="Consulte, busque e gerencie os clientes."
          acao={<BotaoLink to="/clientes/novo">Novo cliente</BotaoLink>}
        />

        <div className="campo">
          <label htmlFor="busca-cliente">Buscar</label>
          <input
            id="busca-cliente"
            type="search"
            placeholder="Informe o CNPJ"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {clientes.length === 0 ? (
          <p className="lista-vazia">
            Nenhum cliente cadastrado ainda.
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
                  <th>Categoria</th>
                  <th>Limite de crédito</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((cliente) => (
                  <tr key={cliente.cnpj}>
                    <td>{cliente.nome}</td>
                    <td>{formatarCnpj(cliente.cnpj)}</td>
                    <td>{formatarTelefone(cliente.telefone)}</td>
                    <td>{cliente.email}</td>
                    <td>{cliente.categoria}</td>
                    <td>{formatarMoeda(cliente.limite)}</td>
                    <td>
                      <div className="acoes-linha">
                        <BotaoLink variante="secundario" to={`/clientes/${cliente.cnpj}`}>
                          Editar
                        </BotaoLink>

                        <BotaoLink
                          variante="perigo"
                          onClick={() => { remover(cliente.cnpj); }}
                        >
                          Remover
                        </BotaoLink>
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