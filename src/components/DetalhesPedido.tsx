import type { Pedido } from "../types/Pedido.ts";
import { data, moeda, NOME_PAGAMENTO } from "../utils/formatar.ts";

interface DetalhesPedidoProps {
  pedido: Pedido;
  mostrarCliente?: boolean;
}

function DetalhesPedido({ pedido, mostrarCliente = false }: DetalhesPedidoProps) {
  return (
    <>
      <dl className="dados-grade">
        {mostrarCliente && (
          <div>
            <dt>Cliente</dt>
            <dd>{pedido.nomeCliente}</dd>
          </div>
        )}
        <div>
          <dt>Emissão</dt>
          <dd>{data(pedido.dataEmissao)}</dd>
        </div>
        <div>
          <dt>Vencimento</dt>
          <dd>{data(pedido.dataVencimento)}</dd>
        </div>
        <div>
          <dt>Forma de pagamento</dt>
          <dd>{NOME_PAGAMENTO[pedido.formaPagamento] ?? "—"}</dd>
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
            {pedido.itens.map((item) => (
              <tr key={item.materialId}>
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
    </>
  );
}

export default DetalhesPedido;
