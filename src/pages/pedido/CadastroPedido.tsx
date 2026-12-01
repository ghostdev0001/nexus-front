import { useNavigate } from "react-router";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

function hoje(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function CadastroPedido() {

  const navigate = useNavigate();


  return (
    <>
      <main className="pagina-cadastro">
        <form
          className="cartao-cadastro"
        >
          <CabecalhoPagina
            titulo="Novo pedido"
            descricao="Escolha o cliente, adicione os materiais e defina pagamento e vencimento."
          />
          <div className="campo">
            <label htmlFor="pedido-vencimento">Data de vencimento</label>
            <input
              id="pedido-vencimento"
              type="date"
              required
              min={hoje()}
            />
          </div>

          <div className="campo">
            <label htmlFor="pedido-pagamento">Forma de pagamento</label>
            <select
              id="pedido-pagamento"
            >
              <option value="PIX">PIX</option>
              <option value="DINHEIRO">Dinheiro</option>
              <option value="LIMITE">Limite de crédito</option>
            </select>
          </div>

          <fieldset className="pedido-item">
            <legend>Itens do pedido</legend>

            <div className="campo">
              <label htmlFor="pedido-material">Material</label>
              <select
                id="pedido-material"
              >
                <option value="">Selecione o material</option>
              </select>
            </div>

            <div className="campo">
              <label htmlFor="pedido-quantidade">Quantidade</label>
              <input
                id="pedido-quantidade"
                type="number"
                min="1"
                step="1"
              />
            </div>

            <Botao variante="secundario">
              Adicionar item
            </Botao>
          </fieldset>

          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Qtd.</th>
                  <th>Valor unit.</th>
                  <th>Subtotal</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              {/* <tr key={item.materialId}>
                    <td>{item.nomeMaterial}</td>
                    <td>{item.quantidade}</td>
                    <td>{moeda.format(item.valorUnitario)}</td>
                    <td>{moeda.format(item.valorUnitario * item.quantidade)}</td> */}
              <td>
                <Botao
                  variante="perigo"
                >
                  Remover
                </Botao>
              </td>
              <tfoot>
              </tfoot>
            </table>
          </div>

          <div className="acoes-cadastro">
            <Botao variante="secundario" onClick={() => navigate("/pedidos")}>
              Cancelar
            </Botao>

            <Botao type="submit">
              Salvar pedido
            </Botao>
          </div>
        </form >
      </main >
    </>
  );
}

export default CadastroPedido;
