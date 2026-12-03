import { useEffect, useState } from "react";
import type { EstadoDesconto } from "../../types/Desconto.ts";
import { useAuth } from "../../contexts/AuthContext.tsx";
import { decidir, listarDescontos, type Solicitacao } from "../../services/descontoService.ts";
import { listarPedidosCompletos, type PedidoCompleto } from "../../services/pedidoService.ts";
import { data, moeda, NOME_ESTADO_DESCONTO } from "../../utils/formatar.ts";
import { aplicarDesconto } from "../../utils/desconto.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";

function ListarDesconto() {
  const { usuario } = useAuth();
  const podeAprovar = usuario?.role === "GERENTE" || usuario?.role === "ADMIN";
  const [descontos, setDescontos] = useState<Solicitacao[]>([]);
  const [pedidos, setPedidos] = useState<PedidoCompleto[]>([]);
  const [estado, setEstado] = useState<EstadoDesconto | "">("PENDENTE");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let componenteAtivo = true;

    Promise.all([listarDescontos(), listarPedidosCompletos()])
      .then(([dadosDescontos, dadosPedidos]) => {
        if (!componenteAtivo) return;
        setDescontos(dadosDescontos);
        setPedidos(dadosPedidos);
      })
      .catch((e: unknown) => {
        if (componenteAtivo) {
          setErro(e instanceof Error ? e.message : "Não foi possível carregar as solicitações.");
        }
      })
      .finally(() => {
        if (componenteAtivo) setCarregando(false);
      });

    return () => {
      componenteAtivo = false;
    };
  }, [recarga]);

  const filtrados = descontos.filter((d) => !estado || d.estadoSolicitacao === estado);
  const pedidoDe = (desconto: Solicitacao) => pedidos.find((p) => p.id === desconto.pedidoId);

  async function handleAlterar(desconto: Solicitacao, novoEstado: "APROVADA" | "CANCELADA") {
    const acao = novoEstado === "APROVADA" ? "Aprovar" : "Cancelar";
    if (!confirm(`${acao} o desconto de ${desconto.desconto}% para "${desconto.clienteNome}"?`)) return;

    // Pedido aprovado ou cancelado não muda mais de valor.
    if (novoEstado === "APROVADA" && pedidoDe(desconto)?.estadoPedido !== "PENDENTE") {
      alert(
        "O pedido não está mais pendente, então o desconto não pode ser aplicado. Cancele a solicitação.",
      );
      return;
    }

    try {
      await decidir(desconto.id, novoEstado);
      setRecarga((n) => n + 1);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Não foi possível alterar a solicitação.");
    }
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Solicitações de desconto"
          descricao="Analise, aprove ou cancele os descontos pedidos para os pedidos."
          acao={<BotaoLink to="/descontos/novo">Nova solicitação</BotaoLink>}
        />

        <div className="filtros-lista filtros-lista-curto">
          <div className="campo">
            <label htmlFor="filtro-desconto">Estado</label>
            <select
              id="filtro-desconto"
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoDesconto | "")}
            >
              <option value="">Todas</option>
              <option value="PENDENTE">Pendentes</option>
              <option value="APROVADA">Aprovadas</option>
              <option value="CANCELADA">Canceladas</option>
            </select>
          </div>
        </div>

        {carregando ? (
          <p className="lista-vazia">Carregando solicitações...</p>
        ) : erro ? (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        ) : filtrados.length === 0 ? (
          <p className="lista-vazia">
            {descontos.length === 0
              ? "Nenhuma solicitação de desconto ainda."
              : "Nenhuma solicitação nesse estado."}
          </p>
        ) : (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Gerente</th>
                  <th className="numero">Valor do pedido</th>
                  <th className="numero">Desconto</th>
                  <th className="numero">Valor final</th>
                  <th>Motivo</th>
                  <th>Decidido em</th>
                  <th>Estado</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((desconto) => {
                  const valorPedido = pedidoDe(desconto)?.valorBruto;
                  return (
                    <tr key={desconto.id}>
                      <td>{desconto.clienteNome}</td>
                      <td>{desconto.gerenteNome || "—"}</td>
                      <td className="numero">{moeda(valorPedido)}</td>
                      <td className="numero">{desconto.desconto}%</td>
                      <td className="numero">
                        {valorPedido == null
                          ? "—"
                          : moeda(aplicarDesconto(valorPedido, desconto.desconto))}
                      </td>
                      <td>
                        <span className="texto-truncado" title={desconto.justificativa}>
                          {desconto.justificativa || "—"}
                        </span>
                      </td>
                      <td>{data(desconto.dataDecisao)}</td>
                      <td>
                        <span
                          className={`etiqueta etiqueta-${desconto.estadoSolicitacao.toLowerCase()}`}
                        >
                          {NOME_ESTADO_DESCONTO[desconto.estadoSolicitacao]}
                        </span>
                      </td>
                      <td>
                        {desconto.estadoSolicitacao === "PENDENTE" && (
                          <div className="acoes-linha">
                            {podeAprovar && (
                              <Botao
                                variante="sucesso"
                                onClick={() => handleAlterar(desconto, "APROVADA")}
                              >
                                Aprovar
                              </Botao>
                            )}
                            <Botao
                              variante="perigo"
                              onClick={() => handleAlterar(desconto, "CANCELADA")}
                            >
                              Cancelar
                            </Botao>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default ListarDesconto;
