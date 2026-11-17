import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { listarPedidos } from "../../services/pedidoStorage.ts";
import { listarDescontos, salvarDesconto, temSolicitacaoAtiva } from "../../services/descontoStorage.ts";
import { data, moeda } from "../../utils/formatar.ts";
import {
  aplicarDesconto,
  percentuaisDisponiveis,
  type PercentualSolicitavel,
} from "../../utils/desconto.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

function CadastroDesconto() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();

  // Só entram pedidos pendentes, sem solicitação ativa e que ainda podem subir de desconto
  // (básico pede 5% ou 10%; VIP já tem 5% e pede 10% ou 15%).
  const [pedidos] = useState(() => {
    const descontos = listarDescontos();
    return listarPedidos().filter(
      (p) =>
        p.estadoPedido === "PENDENTE" &&
        !temSolicitacaoAtiva(p.id, descontos) &&
        percentuaisDisponiveis(p.tipoCliente, p.percentualDesconto).length > 0,
    );
  });

  const [pedidoId, setPedidoId] = useState(() => {
    const doParametro = parametros.get("pedido") ?? "";
    return pedidos.some((p) => p.id === doParametro) ? doParametro : "";
  });
  const [percentual, setPercentual] = useState<PercentualSolicitavel | "">("");
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");

  const pedido = pedidos.find((p) => p.id === pedidoId);
  const opcoes = pedido ? percentuaisDisponiveis(pedido.tipoCliente, pedido.percentualDesconto) : [];

  function handleSubmit(evento: React.FormEvent) {
    evento.preventDefault();
    if (!pedido) {
      setErro("Selecione um pedido.");
      return;
    }
    if (!percentual) {
      setErro("Escolha o percentual de desconto.");
      return;
    }
    try {
      salvarDesconto({
        pedidoId: pedido.id,
        nomeCliente: pedido.nomeCliente,
        valorPedido: pedido.valorBruto,
        percentual,
        motivo: motivo.trim(),
      });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar a solicitação.");
      return;
    }
    navigate("/descontos");
  }

  if (pedidos.length === 0) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <CabecalhoPagina titulo="Nova solicitação de desconto" />
          <p className="lista-vazia">
            Nenhum pedido disponível para desconto. Só pedidos pendentes recebem desconto, cada
            pedido aceita uma solicitação por vez e pedidos que já estão no desconto máximo da
            categoria do cliente não podem receber mais.
          </p>
          <div className="acoes-cadastro">
            <Botao variante="secundario" onClick={() => navigate("/descontos")}>
              Voltar
            </Botao>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="pagina-cadastro">
      <form className="cartao-cadastro" onSubmit={handleSubmit}>
        <CabecalhoPagina
          titulo="Nova solicitação de desconto"
          descricao="Cliente básico pode receber 5% ou 10%; VIP, 10% ou 15%. O desconto substitui o atual do pedido após a aprovação do gerente."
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
                setPercentual("");
                setErro("");
              }}
            >
              <option value="">Selecione um pedido</option>
              {pedidos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nomeCliente}
                  {p.tipoCliente === "vip" ? " (VIP)" : ""} · {moeda(p.valorTotal)} ·{" "}
                  {data(p.dataEmissao)}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="desconto-percentual">Desconto</label>
            <select
              id="desconto-percentual"
              required
              disabled={!pedido}
              value={percentual}
              onChange={(e) => {
                setPercentual(Number(e.target.value) as PercentualSolicitavel);
                setErro("");
              }}
            >
              <option value="">Selecione o percentual</option>
              {opcoes.map((p) => (
                <option key={p} value={p}>
                  {p}%
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="desconto-motivo">Motivo</label>
            <textarea
              id="desconto-motivo"
              rows={3}
              placeholder="Ex.: compra em grande volume, negociação especial…"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </div>

          {pedido && (
            <dl className="dados-grade dados-grade-destaque">
              <div>
                <dt>Valor do pedido</dt>
                <dd>{moeda(pedido.valorBruto)}</dd>
              </div>
              <div>
                <dt>Desconto atual</dt>
                <dd>{pedido.percentualDesconto}%</dd>
              </div>
              <div>
                <dt>Valor final se aprovado</dt>
                <dd>{percentual ? moeda(aplicarDesconto(pedido.valorBruto, percentual)) : "—"}</dd>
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
