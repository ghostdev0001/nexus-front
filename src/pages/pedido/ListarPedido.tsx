import { useState } from "react";
import type { EstadoPedido, FormaPagamento, ItemPedido, Pedido } from "../../types/Pedido.ts";
import { listarPedidos, removerPedido } from "../../services/pedidoStorage.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import { usePerfil } from "../../perfil/PerfilContext.ts";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const NOME_ESTADO: Record<EstadoPedido, string> = {
  APROVADO: "Aprovado",
  PENDENTE: "Pendente",
  CANCELADO: "Cancelado",
};

const NOME_PAGAMENTO: Record<FormaPagamento, string> = {
  LIMITE: "Limite de crédito",
  DINHEIRO: "Dinheiro",
  PIX: "PIX",
};

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

const normalizar = (texto?: string | null): string =>
  (texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

function ResumoItens({ itens }: { itens: ItemPedido[] }) {
  if (itens.length === 0) return <>—</>;

  const [primeiro, ...resto] = itens;
  const texto = (item: ItemPedido) => `${item.quantidade}× ${item.nomeMaterial}`;

  if (resto.length === 0) {
    return <span className="itens-resumo">{texto(primeiro)}</span>;
  }

  return (
    <details className="itens-pedido">
      <summary>
        <span className="itens-resumo">{texto(primeiro)}</span>
        <span className="itens-mais">+{resto.length}</span>
      </summary>
      <ul>
        {itens.map((item) => (
          <li key={item.materialId}>{texto(item)}</li>
        ))}
      </ul>
    </details>
  );
}

function ListarPedido() {
  const [pedidos, setPedidos] = useState<Pedido[]>(listarPedidos);
  const [busca, setBusca] = useState("");
  const [estado, setEstado] = useState<EstadoPedido | "">("");
  const { pode } = usePerfil();

  const termo = normalizar(busca);

  const filtrados = pedidos.filter(
    (p) => normalizar(p.nomeCliente).includes(termo) && (!estado || p.estadoPedido === estado),
  );

  function handleRemover(pedido: Pedido) {
    if (!confirm(`Remover o pedido de "${pedido.nomeCliente}" (${moeda.format(pedido.valorTotal)})?`)) return;
    removerPedido(pedido.id);
    setPedidos(listarPedidos());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Pedidos"
          descricao="Acompanhe os pedidos e o estado de cada venda."
          acao={<BotaoLink to="/pedidos/novo">Novo pedido</BotaoLink>}
        />

        <div className="filtros-lista">
          <div className="campo">
            <label htmlFor="busca-pedido">Buscar</label>
            <input
              id="busca-pedido"
              type="search"
              placeholder="Nome do cliente"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="filtro-estado">Estado</label>
            <select
              id="filtro-estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoPedido | "")}
            >
              <option value="">Todos</option>
              <option value="PENDENTE">Pendente</option>
              <option value="APROVADO">Aprovado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
        </div>

        {filtrados.length === 0 ? (
          <p className="lista-vazia">
            {pedidos.length === 0
              ? "Nenhum pedido cadastrado ainda."
              : "Nenhum pedido encontrado para esse filtro."}
          </p>
        ) : (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Itens</th>
                  <th>Total</th>
                  <th>Pagamento</th>
                  <th>Emissão</th>
                  <th>Vencimento</th>
                  <th>Estado</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((pedido) => (
                  <tr key={pedido.id}>
                    <td>{pedido.nomeCliente}</td>
                    <td>
                      <ResumoItens itens={pedido.itens} />
                    </td>
                    <td>{moeda.format(pedido.valorTotal)}</td>
                    <td>{NOME_PAGAMENTO[pedido.formaPagamento] ?? "—"}</td>
                    <td>{pedido.dataEmissao ? formatarData(pedido.dataEmissao) : "—"}</td>
                    <td>{pedido.dataVencimento ? formatarData(pedido.dataVencimento) : "—"}</td>
                    <td>
                      <span className={`etiqueta etiqueta-${pedido.estadoPedido?.toLowerCase()}`}>
                        {NOME_ESTADO[pedido.estadoPedido] ?? "—"}
                      </span>
                    </td>
                    <td>
                      <div className="acoes-linha">
                        <BotaoLink variante="secundario" to={`/pedidos/${pedido.id}`}>
                          Ver detalhes
                        </BotaoLink>
                        {pode("pedido:remover") && (
                          <Botao
                            variante="perigo"
                            onClick={() => handleRemover(pedido)}
                          >
                            Remover
                          </Botao>
                        )}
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

export default ListarPedido;
