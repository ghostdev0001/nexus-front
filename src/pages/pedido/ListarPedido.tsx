import { useEffect, useState } from "react";
import type { EstadoPedido } from "../../types/Pedido.ts";
import {
  listarPedidosCompletos,
  remover,
  type ItemDoPedido,
  type PedidoCompleto,
} from "../../services/pedidoService.ts";
import { data, moeda, NOME_ESTADO_PEDIDO } from "../../utils/formatar.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";

const normalizar = (texto?: string | null): string =>
  (texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

function ResumoItens({ itens }: { itens: ItemDoPedido[] }) {
  if (itens.length === 0) return <>—</>;

  const [primeiro, ...resto] = itens;
  const texto = (item: ItemDoPedido) => `${item.quantidade}× ${item.nomeMaterial}`;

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
        {itens.map((item, i) => (
          <li key={i}>{texto(item)}</li>
        ))}
      </ul>
    </details>
  );
}

function ListarPedido() {
  const [pedidos, setPedidos] = useState<PedidoCompleto[]>([]);
  const [busca, setBusca] = useState("");
  const [estado, setEstado] = useState<EstadoPedido | "">("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let componenteAtivo = true;

    listarPedidosCompletos()
      .then((dados) => {
        if (componenteAtivo) setPedidos(dados);
      })
      .catch((e: unknown) => {
        if (componenteAtivo) {
          setErro(e instanceof Error ? e.message : "Não foi possível carregar os pedidos.");
        }
      })
      .finally(() => {
        if (componenteAtivo) setCarregando(false);
      });

    return () => {
      componenteAtivo = false;
    };
  }, [recarga]);

  const termo = normalizar(busca);

  const filtrados = pedidos.filter(
    (p) => normalizar(p.clienteNome).includes(termo) && (!estado || p.estadoPedido === estado),
  );

  async function handleRemover(pedido: PedidoCompleto) {
    if (!confirm(`Remover o pedido de "${pedido.clienteNome}"?`)) return;
    try {
      await remover(pedido.id);
      setRecarga((n) => n + 1);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Não foi possível remover o pedido.");
    }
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

        {carregando ? (
          <p className="lista-vazia">Carregando pedidos...</p>
        ) : erro ? (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        ) : filtrados.length === 0 ? (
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
                  <th>Vencimento</th>
                  <th>Estado</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((pedido) => (
                  <tr key={pedido.id}>
                    <td>{pedido.clienteNome}</td>
                    <td>
                      <ResumoItens itens={pedido.itens} />
                    </td>
                    <td>{moeda(pedido.valorTotal)}</td>
                    <td>{data(pedido.dataVencimento)}</td>
                    <td>
                      <span className={`etiqueta etiqueta-${pedido.estadoPedido?.toLowerCase()}`}>
                        {NOME_ESTADO_PEDIDO[pedido.estadoPedido] ?? "—"}
                      </span>
                    </td>
                    <td>
                      <div className="acoes-linha">
                        <BotaoLink variante="secundario" to={`/pedidos/${pedido.id}`}>
                          Ver detalhes
                        </BotaoLink>
                        <Botao variante="perigo" onClick={() => handleRemover(pedido)}>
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

export default ListarPedido;
