import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { EstadoPedido } from "../../types/Pedido.ts";
import { ApiError } from "../../services/api.ts";
import {
  buscarPedidoCompleto,
  editar,
  type PedidoCompleto,
} from "../../services/pedidoService.ts";
import { data, moeda, NOME_ESTADO_PEDIDO } from "../../utils/formatar.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";

function DetalhePedido() {
  const { id = "" } = useParams();
  const [pedido, setPedido] = useState<PedidoCompleto | null>(null);
  const [estado, setEstado] = useState<EstadoPedido>("PENDENTE");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let componenteAtivo = true;

    buscarPedidoCompleto(Number(id))
      .then((dados) => {
        if (!componenteAtivo) return;
        setPedido(dados);
        setEstado(dados.estadoPedido);
      })
      .catch((e: unknown) => {
        if (!componenteAtivo) return;
        if (e instanceof ApiError && e.status === 404) {
          setPedido(null);
        } else {
          setErro(e instanceof Error ? e.message : "Não foi possível carregar o pedido.");
        }
      })
      .finally(() => {
        if (componenteAtivo) setCarregando(false);
      });

    return () => {
      componenteAtivo = false;
    };
  }, [id, recarga]);

  async function handleSalvarEstado() {
    try {
      await editar(Number(id), { estadoPedido: estado });
      setMensagem("Estado do pedido atualizado.");
      setRecarga((n) => n + 1);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível alterar o estado do pedido.");
    }
  }

  if (carregando || erro || !pedido) {
    return (
      <main className="pagina-lista">
        <section className="cartao-lista">
          <Link className="link-voltar" to="/pedidos">← Pedidos</Link>
          {carregando ? (
            <p className="lista-vazia">Carregando pedido...</p>
          ) : erro ? (
            <p className="mensagem-erro" role="alert">{erro}</p>
          ) : (
            <p className="lista-vazia">Pedido não encontrado.</p>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <Link className="link-voltar" to="/pedidos">← Pedidos</Link>

        <CabecalhoPagina
          titulo={`Pedido de ${pedido.clienteNome}`}
          acao={
            <span className={`etiqueta etiqueta-grande etiqueta-${pedido.estadoPedido.toLowerCase()}`}>
              {NOME_ESTADO_PEDIDO[pedido.estadoPedido]}
            </span>
          }
        />

        <dl className="dados-grade">
          <div>
            <dt>Cliente</dt>
            <dd>{pedido.clienteNome}</dd>
          </div>
          <div>
            <dt>Vencimento</dt>
            <dd>{data(pedido.dataVencimento)}</dd>
          </div>
        </dl>

        <h2 className="titulo-secao">Materiais</h2>
        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th>Material</th>
                <th className="numero">Quantidade</th>
                <th className="numero">Valor unitário</th>
                <th className="numero">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {pedido.itens.map((item, i) => (
                <tr key={i}>
                  <td>{item.nomeMaterial}</td>
                  <td className="numero">{item.quantidade}</td>
                  <td className="numero">{moeda(item.valorUnitario)}</td>
                  <td className="numero">{moeda(item.valorUnitario * item.quantidade)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              {pedido.percentualDesconto > 0 && (
                <>
                  <tr>
                    <th colSpan={3}>Subtotal</th>
                    <th className="numero">{moeda(pedido.valorBruto)}</th>
                  </tr>
                  <tr>
                    <th colSpan={3}>Desconto ({pedido.percentualDesconto}%)</th>
                    <th className="numero">− {moeda(pedido.valorBruto - pedido.valorTotal)}</th>
                  </tr>
                </>
              )}
              <tr>
                <th colSpan={3}>Total do pedido</th>
                <th className="numero">{moeda(pedido.valorTotal)}</th>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="painel-acao">
          <div className="campo">
            <label htmlFor="pedido-estado">Alterar estado</label>
            <select
              id="pedido-estado"
              value={estado}
              onChange={(e) => {
                setEstado(e.target.value as EstadoPedido);
                setMensagem("");
              }}
            >
              <option value="PENDENTE">Pendente</option>
              <option value="APROVADO">Aprovado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
          <Botao onClick={handleSalvarEstado} disabled={estado === pedido.estadoPedido}>
            Salvar estado
          </Botao>
          {pedido.estadoPedido === "PENDENTE" && !pedido.solicitacaoAtiva && (
            <BotaoLink variante="secundario" to={`/descontos/novo?pedido=${pedido.id}`}>
              Solicitar desconto
            </BotaoLink>
          )}
        </div>
        {mensagem && <p className="mensagem-sucesso" role="status">{mensagem}</p>}
      </section>
    </main>
  );
}

export default DetalhePedido;
