import { useState } from "react";
import { Link, useNavigate } from "react-router";
import type { FormaPagamento, ItemPedido } from "../../types/Pedido.ts";
import { listarClientes } from "../../services/clienteStorage.ts";
import { listarMateriais } from "../../services/materialStorage.ts";
import { salvarPedido } from "../../services/pedidoStorage.ts";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function hoje(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function CadastroPedido() {
  
  const navigate = useNavigate();

  const [clientes] = useState(listarClientes);
  const [materiais] = useState(listarMateriais);

  const [clienteId, setClienteId] = useState("");
  const [dataEmissao, setDataEmissao] = useState(hoje);
  const [dataVencimento, setDataVencimento] = useState("");
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>("PIX");
  const [itens, setItens] = useState<ItemPedido[]>([]); // itens já adicionados ao pedido
  const [erro, setErro] = useState(""); // mensagem de erro exibida abaixo do formulário

  const [materialId, setMaterialId] = useState("");
  const [quantidade, setQuantidade] = useState("1");

  const valorTotal = itens.reduce((soma, item) => soma + item.valorUnitario * item.quantidade, 0);

  function handleAdicionarItem() {
    const material = materiais.find((m) => m.id === materialId);
    // O input guarda texto; convertemos para número antes de validar.
    const qtd = Number(quantidade);

    if (!material) {
      setErro("Selecione um material.");
      return;
    }
    if (!Number.isInteger(qtd) || qtd <= 0) {
      setErro("Informe uma quantidade inteira maior que zero.");
      return;
    }

    setItens((atuais) => {
      const existente = atuais.find((i) => i.materialId === material.id);
      if (existente) {
        return atuais.map((i) =>
          i.materialId === material.id ? { ...i, quantidade: i.quantidade + qtd } : i,
        );
      }
      return [
        ...atuais,
        {
          materialId: material.id,
          nomeMaterial: material.nome,
          valorUnitario: material.valor,
          quantidade: qtd,
        },
      ];
    });

    setMaterialId("");
    setQuantidade("1");
    setErro("");
  }

  function handleRemoverItem(id: string) {
    setItens((atuais) => atuais.filter((i) => i.materialId !== id));
  }

  function handleSubmit() {
    const cliente = clientes.find((c) => c.id === clienteId);

    if (!cliente) {
      setErro("Selecione o cliente do pedido.");
      return;
    }
    if (itens.length === 0) {
      setErro("Adicione pelo menos um item ao pedido.");
      return;
    }
    if (!dataEmissao || !dataVencimento) {
      setErro("Informe a data de emissão e a data de vencimento.");
      return;
    }

    if (dataVencimento < dataEmissao) {
      setErro("A data de vencimento não pode ser anterior à data de emissão.");
      return;
    }
    if (formaPagamento === "LIMITE" && valorTotal > cliente.limiteCredito) {
      setErro(
        `O total do pedido (${moeda.format(valorTotal)}) ultrapassa o limite de crédito do cliente (${moeda.format(cliente.limiteCredito)}).`,
      );
      return;
    }

    salvarPedido({
      clienteId: cliente.id,
      nomeCliente: cliente.nome,
      itens,
      valorTotal,
      dataEmissao,
      dataVencimento,
      estadoPedido: "PENDENTE",
      formaPagamento,
    });
    navigate("/pedidos");
  }

  if (clientes.length === 0 || materiais.length === 0) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <h1>Cadastrar pedido</h1>
          <p className="lista-vazia">
            Para cadastrar um pedido é preciso ter ao menos um{" "}
            {clientes.length === 0 ? (
              <Link to="/clientes/novo">cliente</Link>
            ) : (
              <Link to="/materiais/novo">material</Link>
            )}{" "}
            cadastrado.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="pagina-cadastro">
      <form
        className="cartao-cadastro"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <h1>Cadastrar pedido</h1>

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="pedido-cliente">Cliente</label>
            <select
              id="pedido-cliente"
              required
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
            >
              <option value="">Selecione o cliente</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="pedido-emissao">Data de emissão</label>
            <input
              id="pedido-emissao"
              type="date"
              required
              value={dataEmissao}
              onChange={(e) => setDataEmissao(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="pedido-vencimento">Data de vencimento</label>
            <input
              id="pedido-vencimento"
              type="date"
              required
              min={dataEmissao}
              value={dataVencimento}
              onChange={(e) => setDataVencimento(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="pedido-pagamento">Forma de pagamento</label>
            <select
              id="pedido-pagamento"
              value={formaPagamento}
              onChange={(e) => setFormaPagamento(e.target.value as FormaPagamento)}
            >
              <option value="PIX">PIX</option>
              <option value="DINHEIRO">Dinheiro</option>
              <option value="LIMITE">Limite de crédito</option>
            </select>
          </div>

          <fieldset className="pedido-item">
            <legend>Adicionar item</legend>

            <div className="campo">
              <label htmlFor="pedido-material">Material</label>
              <select
                id="pedido-material"
                value={materialId}
                onChange={(e) => setMaterialId(e.target.value)}
              >
                <option value="">Selecione o material</option>
                {materiais.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome} — {moeda.format(m.valor)}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="pedido-quantidade">Quantidade</label>
              <input
                id="pedido-quantidade"
                type="number"
                min="1"
                step="1"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
              />
            </div>

            <button type="button" className="botao-secundario" onClick={handleAdicionarItem}>
              Adicionar
            </button>
          </fieldset>

          {itens.length === 0 ? (
            <p className="lista-vazia">Nenhum item adicionado.</p>
          ) : (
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
                <tbody>
                  {itens.map((item) => (
                    <tr key={item.materialId}>
                      <td>{item.nomeMaterial}</td>
                      <td>{item.quantidade}</td>
                      <td>{moeda.format(item.valorUnitario)}</td>
                      <td>{moeda.format(item.valorUnitario * item.quantidade)}</td>
                      <td>
                        <button
                          type="button"
                          className="botao-remover"
                          onClick={() => handleRemoverItem(item.materialId)}
                        >
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th colSpan={3}>Total</th>
                    <th colSpan={2}>{moeda.format(valorTotal)}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <button type="button" className="botao-secundario" onClick={() => navigate("/pedidos")}>
            Cancelar
          </button>

          <button type="submit" className="botao-principal">
            Cadastrar pedido
          </button>
        </div>
      </form>
    </main>
  );
}

export default CadastroPedido;
