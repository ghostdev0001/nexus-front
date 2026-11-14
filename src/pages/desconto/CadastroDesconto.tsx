import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { listarPedidos } from "../../services/pedidoStorage.ts";
import { salvarDesconto } from "../../services/descontoStorage.ts";
import { data, moeda } from "../../utils/formatar.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

function CadastroDesconto() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();
  const [pedidos] = useState(listarPedidos);

  const [pedidoId, setPedidoId] = useState(parametros.get("pedido") ?? "");
  const [percentual, setPercentual] = useState("");
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");

  const pedido = pedidos.find((p) => p.id === pedidoId);
  const percentualNumero = Number(percentual) || 0;

  function handleSubmit(evento: React.FormEvent) {
    evento.preventDefault();
    if (!pedido) {
      setErro("Selecione um pedido.");
      return;
    }
    salvarDesconto({
      pedidoId: pedido.id,
      nomeCliente: pedido.nomeCliente,
      valorPedido: pedido.valorTotal,
      percentual: percentualNumero,
      motivo: motivo.trim(),
    });
    navigate("/descontos");
  }

  return (
    <main className="pagina-cadastro">
      <form className="cartao-cadastro" onSubmit={handleSubmit}>
        <CabecalhoPagina
          titulo="Nova solicitação de desconto"
          descricao="Escolha o pedido e informe o percentual e o motivo do desconto."
        />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="desconto-pedido">Pedido</label>
            <select
              id="desconto-pedido"
              required
              value={pedidoId}
              onChange={(e) => {
                setPedidoId(e.target.value);
                setErro("");
              }}
            >
              <option value="">Selecione um pedido</option>
              {pedidos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nomeCliente} · {moeda(p.valorTotal)} · {data(p.dataEmissao)}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="desconto-percentual">Desconto (%)</label>
            <input
              id="desconto-percentual"
              type="number"
              required
              min="0.01"
              max="100"
              step="0.01"
              placeholder="0"
              value={percentual}
              onChange={(e) => setPercentual(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="desconto-motivo">Motivo</label>
            <textarea
              id="desconto-motivo"
              rows={3}
              placeholder="Ex.: cliente fiel, compra em grande volume…"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </div>

          {pedido && (
            <dl className="dados-grade dados-grade-destaque">
              <div>
                <dt>Valor do pedido</dt>
                <dd>{moeda(pedido.valorTotal)}</dd>
              </div>
              <div>
                <dt>Desconto</dt>
                <dd>− {moeda((pedido.valorTotal * percentualNumero) / 100)}</dd>
              </div>
              <div>
                <dt>Valor final</dt>
                <dd>{moeda(pedido.valorTotal * (1 - percentualNumero / 100))}</dd>
              </div>
            </dl>
          )}
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={() => navigate("/descontos")}>
            Cancelar
          </Botao>
          <Botao type="submit">Enviar solicitação</Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroDesconto;
