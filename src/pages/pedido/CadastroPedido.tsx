import { useState } from "react";
import { Link, useNavigate } from "react-router";
import type { FormaPagamento, ItemPedido } from "../../types/Pedido.ts";
import { listarClientes } from "../../services/clienteStorage.ts";
import { listarMateriais } from "../../services/materialStorage.ts";
import { salvarPedido } from "../../services/pedidoStorage.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { usePerfil } from "../../perfil/PerfilContext.ts";
import { aplicarDesconto, descontoPadrao } from "../../utils/desconto.ts";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function hoje(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function CadastroPedido() {
  
  const navigate = useNavigate();
  const { pode } = usePerfil();

  const [clientes] = useState(listarClientes);
  const [materiais] = useState(listarMateriais);

  const [clienteId, setClienteId] = useState("");
  const [dataVencimento, setDataVencimento] = useState("");
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>("PIX");
  const [itens, setItens] = useState<ItemPedido[]>([]); 
  const [erro, setErro] = useState(""); 

  const [materialId, setMaterialId] = useState("");
  const [quantidade, setQuantidade] = useState("1");

  const clienteSelecionado = clientes.find((c) => c.id === clienteId);
  const percentualDesconto = clienteSelecionado ? descontoPadrao(clienteSelecionado.tipo) : 0;
  const valorBruto = itens.reduce((soma, item) => soma + item.valorUnitario * item.quantidade, 0);
  const valorTotal = aplicarDesconto(valorBruto, percentualDesconto);

  function handleAdicionarItem() {
    const material = materiais.find((m) => m.id === materialId);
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
    const cliente = clienteSelecionado;

    if (!cliente) {
      setErro("Selecione o cliente do pedido.");
      return;
    }
    if (itens.length === 0) {
      setErro("Adicione pelo menos um item ao pedido.");
      return;
    }
    if (!dataVencimento) {
      setErro("Informe a data de vencimento.");
      return;
    }

    if (dataVencimento < hoje()) {
      setErro("A data de vencimento não pode ser anterior à data de hoje.");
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
      tipoCliente: cliente.tipo,
      itens,
      valorBruto,
      percentualDesconto,
      valorTotal,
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
          <CabecalhoPagina
            titulo="Novo pedido"
            descricao="Para registrar um pedido, primeiro cadastre o que está faltando."
          />
          <p className="lista-vazia">
            Para cadastrar um pedido é preciso ter ao menos um{" "}
            {clientes.length === 0 ? (
              pode("cliente:gerenciar") ? <Link to="/clientes/novo">cliente</Link> : "cliente"
            ) : pode("material:gerenciar") ? (
              <Link to="/materiais/novo">material</Link>
            ) : (
              "material"
            )}{" "}
            cadastrado.
            {!pode(clientes.length === 0 ? "cliente:gerenciar" : "material:gerenciar") &&
              " Peça ao gerente para fazer esse cadastro."}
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
        <CabecalhoPagina
          titulo="Novo pedido"
          descricao="Escolha o cliente, adicione os materiais e defina pagamento e vencimento."
        />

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
                  {c.tipo === "vip" ? " (VIP · 5% de desconto)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="pedido-vencimento">Data de vencimento</label>
            <input
              id="pedido-vencimento"
              type="date"
              required
              min={hoje()}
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
            <legend>Itens do pedido</legend>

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

            <Botao variante="secundario" onClick={handleAdicionarItem}>
              Adicionar item
            </Botao>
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
                        <Botao
                          variante="perigo"
                          onClick={() => handleRemoverItem(item.materialId)}
                        >
                          Remover
                        </Botao>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  {percentualDesconto > 0 && (
                    <>
                      <tr>
                        <th colSpan={3}>Subtotal</th>
                        <th colSpan={2}>{moeda.format(valorBruto)}</th>
                      </tr>
                      <tr>
                        <th colSpan={3}>Desconto VIP ({percentualDesconto}%)</th>
                        <th colSpan={2}>− {moeda.format(valorBruto - valorTotal)}</th>
                      </tr>
                    </>
                  )}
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
          <Botao variante="secundario" onClick={() => navigate("/pedidos")}>
            Cancelar
          </Botao>

          <Botao type="submit">
            Salvar pedido
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroPedido;
