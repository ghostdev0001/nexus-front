import { useState } from "react";
import { Link, useParams } from "react-router";
import type { EstadoPedido } from "../../types/Pedido.ts";
import { alterarEstadoPedido, buscarPedido } from "../../services/pedidoStorage.ts";
import { NOME_ESTADO_PEDIDO } from "../../utils/formatar.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import DetalhesPedido from "../../components/DetalhesPedido.tsx";
import { usePerfil } from "../../perfil/PerfilContext.ts";
import { temSolicitacaoAtiva } from "../../services/descontoStorage.ts";
import { percentuaisDisponiveis } from "../../utils/desconto.ts";

function DetalhePedido() {
  const { id = "" } = useParams();
  const [pedido, setPedido] = useState(() => buscarPedido(id));
  const [estado, setEstado] = useState<EstadoPedido>(pedido?.estadoPedido ?? "PENDENTE");
  const [mensagem, setMensagem] = useState("");
  const { pode } = usePerfil();

  if (!pedido) {
    return (
      <main className="pagina-lista">
        <section className="cartao-lista">
          <Link className="link-voltar" to="/pedidos">← Pedidos</Link>
          <p className="lista-vazia">Pedido não encontrado.</p>
        </section>
      </main>
    );
  }

  function handleSalvarEstado() {
    alterarEstadoPedido(id, estado);
    setPedido(buscarPedido(id));
    setMensagem("Estado do pedido atualizado.");
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <Link className="link-voltar" to="/pedidos">← Pedidos</Link>

        <CabecalhoPagina
          titulo={`Pedido de ${pedido.nomeCliente}`}
          acao={
            <span className={`etiqueta etiqueta-grande etiqueta-${pedido.estadoPedido.toLowerCase()}`}>
              {NOME_ESTADO_PEDIDO[pedido.estadoPedido]}
            </span>
          }
        />

        <DetalhesPedido pedido={pedido} mostrarCliente />

        <div className="painel-acao">
          {pode("pedido:alterarEstado") && (
            <>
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
            </>
          )}
          {pode("desconto:solicitar") &&
            pedido.estadoPedido === "PENDENTE" &&
            !temSolicitacaoAtiva(pedido.id) &&
            percentuaisDisponiveis(pedido.tipoCliente, pedido.percentualDesconto).length > 0 && (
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
