import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { Gerente } from "../../types/Gerente.ts";
import { listarPedidosCompletos, type PedidoCompleto } from "../../services/pedidoService.ts";
import { listarGerentes } from "../../services/gerenteService.ts";
import {
  PERCENTUAIS_DESCONTO,
  salvar,
  type PercentualDesconto,
} from "../../services/descontoService.ts";
import { data, moeda } from "../../utils/formatar.ts";
import { aplicarDesconto } from "../../utils/desconto.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

function CadastroDesconto() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();

  const [pedidos, setPedidos] = useState<PedidoCompleto[]>([]);
  const [gerentes, setGerentes] = useState<Gerente[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [pedidoId, setPedidoId] = useState("");
  const [gerenteNome, setGerenteNome] = useState("");
  const [percentual, setPercentual] = useState<PercentualDesconto | "">("");
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let componenteAtivo = true;

    Promise.all([listarPedidosCompletos(), listarGerentes()])
      .then(([dadosPedidos, dadosGerentes]) => {
        if (!componenteAtivo) return;
        // Só entram pedidos pendentes e sem solicitação pendente ou aprovada.
        const disponiveis = dadosPedidos.filter(
          (p) => p.estadoPedido === "PENDENTE" && !p.solicitacaoAtiva,
        );
        const doParametro = parametros.get("pedido") ?? "";
        setPedidos(disponiveis);
        setGerentes(dadosGerentes);
        setPedidoId(disponiveis.some((p) => String(p.id) === doParametro) ? doParametro : "");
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
  }, [parametros]);

  const pedido = pedidos.find((p) => String(p.id) === pedidoId);

  async function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!pedido) {
      setErro("Selecione um pedido.");
      return;
    }
    if (!gerenteNome) {
      setErro("Selecione o gerente.");
      return;
    }
    if (!percentual) {
      setErro("Escolha o percentual de desconto.");
      return;
    }
    if (!motivo.trim()) {
      setErro("Informe o motivo do desconto.");
      return;
    }

    setSalvando(true);
    try {
      await salvar({
        pedidoId: pedido.id,
        clienteNome: pedido.clienteNome,
        gerenteNome,
        desconto: percentual,
        justificativa: motivo.trim(),
      });
      navigate("/descontos");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar a solicitação.");
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <CabecalhoPagina titulo="Nova solicitação de desconto" />
          <p className="lista-vazia">Carregando pedidos...</p>
        </section>
      </main>
    );
  }

  if (pedidos.length === 0) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <CabecalhoPagina titulo="Nova solicitação de desconto" />
          {erro ? (
            <p className="mensagem-erro" role="alert">{erro}</p>
          ) : (
            <p className="lista-vazia">
              Nenhum pedido disponível para desconto. Só pedidos pendentes recebem desconto e cada
              pedido aceita uma solicitação por vez.
            </p>
          )}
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
          descricao="O desconto pode ser de 5% ou 10% e vale para o pedido depois da aprovação do gerente."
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
                  {p.clienteNome} · {moeda(p.valorTotal)} · vence {data(p.dataVencimento)}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="desconto-gerente">Gerente</label>
            <select
              id="desconto-gerente"
              required
              value={gerenteNome}
              onChange={(e) => {
                setGerenteNome(e.target.value);
                setErro("");
              }}
            >
              <option value="">Selecione o gerente</option>
              {gerentes.map((g) => (
                <option key={g.cpf} value={g.nome}>
                  {g.nome}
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
                setPercentual(Number(e.target.value) as PercentualDesconto);
                setErro("");
              }}
            >
              <option value="">Selecione o percentual</option>
              {PERCENTUAIS_DESCONTO.map((p) => (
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
              required
              maxLength={500}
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
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Enviando..." : "Enviar solicitação"}
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroDesconto;
