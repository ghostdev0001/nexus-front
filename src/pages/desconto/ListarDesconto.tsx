import { useState } from "react";
import type { EstadoDesconto, SolicitacaoDesconto } from "../../types/Desconto.ts";
import { alterarEstadoDesconto, listarDescontos } from "../../services/descontoStorage.ts";
import { data, moeda, NOME_ESTADO_DESCONTO } from "../../utils/formatar.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import { usePerfil } from "../../perfil/PerfilContext.ts";
import { aplicarDesconto } from "../../utils/desconto.ts";

function ListarDesconto() {
  const [descontos, setDescontos] = useState<SolicitacaoDesconto[]>(listarDescontos);
  const [estado, setEstado] = useState<EstadoDesconto | "">("PENDENTE");
  const { pode } = usePerfil();
  const podeAvaliar = pode("desconto:avaliar");

  const filtrados = descontos.filter((d) => !estado || d.estado === estado);

  function handleAlterar(desconto: SolicitacaoDesconto, novoEstado: EstadoDesconto) {
    const acao = novoEstado === "APROVADA" ? "Aprovar" : "Cancelar";
    if (!confirm(`${acao} o desconto de ${desconto.percentual}% para "${desconto.nomeCliente}"?`)) return;
    try {
      alterarEstadoDesconto(desconto.id, novoEstado);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Não foi possível alterar a solicitação.");
    }
    setDescontos(listarDescontos());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Solicitações de desconto"
          descricao={
            podeAvaliar
              ? "Analise, aprove ou cancele os descontos pedidos para os pedidos."
              : "Acompanhe as solicitações de desconto enviadas para análise do gerente."
          }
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

        {filtrados.length === 0 ? (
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
                  <th className="numero">Valor do pedido</th>
                  <th className="numero">Desconto</th>
                  <th className="numero">Valor final</th>
                  <th>Motivo</th>
                  <th>Solicitado em</th>
                  <th>Estado</th>
                  {podeAvaliar && <th aria-label="Ações"></th>}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((desconto) => (
                  <tr key={desconto.id}>
                    <td>{desconto.nomeCliente}</td>
                    <td className="numero">{moeda(desconto.valorPedido)}</td>
                    <td className="numero">{desconto.percentual}%</td>
                    <td className="numero">
                      {moeda(aplicarDesconto(desconto.valorPedido, desconto.percentual))}
                    </td>
                    <td>
                      <span className="texto-truncado" title={desconto.motivo}>
                        {desconto.motivo || "—"}
                      </span>
                    </td>
                    <td>{data(desconto.criadoEm)}</td>
                    <td>
                      <span className={`etiqueta etiqueta-${desconto.estado.toLowerCase()}`}>
                        {NOME_ESTADO_DESCONTO[desconto.estado]}
                      </span>
                    </td>
                    {podeAvaliar && (
                      <td>
                        {desconto.estado === "PENDENTE" && (
                          <div className="acoes-linha">
                            <Botao
                              variante="sucesso"
                              onClick={() => handleAlterar(desconto, "APROVADA")}
                            >
                              Aprovar
                            </Botao>
                            <Botao
                              variante="perigo"
                              onClick={() => handleAlterar(desconto, "CANCELADA")}
                            >
                              Cancelar
                            </Botao>
                          </div>
                        )}
                      </td>
                    )}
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

export default ListarDesconto;
