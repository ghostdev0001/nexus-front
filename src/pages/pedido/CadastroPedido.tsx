import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import type { Cliente } from "../../types/Cliente.ts";
import type { Material } from "../../types/Material.ts";
import type { FormaPagamento } from "../../types/Pedido.ts";
import { listarClientes } from "../../services/clienteService.ts";
import { lA as listarMateriais } from "../../services/materialService.ts";
import { criarPedido, type ItemDoPedido } from "../../services/pedidoService.ts";
import { moeda } from "../../utils/formatar.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

/** A API exige vencimento no futuro, então o mínimo é amanhã. */
function amanha(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function CadastroPedido() {
  const navigate = useNavigate();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [materiais, setMateriais] = useState<Material[]>([]);

  const [clienteNome, setClienteNome] = useState("");
  const [dataVencimento, setDataVencimento] = useState("");
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>("PIX");
  const [itens, setItens] = useState<ItemDoPedido[]>([]);

  const [materialNome, setMaterialNome] = useState("");
  const [quantidade, setQuantidade] = useState("1");

  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let componenteAtivo = true;

    Promise.all([listarClientes(), listarMateriais()])
      .then(([dadosClientes, dadosMateriais]) => {
        if (!componenteAtivo) return;
        setClientes(dadosClientes ?? []);
        setMateriais(dadosMateriais);
      })
      .catch((e: unknown) => {
        if (componenteAtivo) {
          setErro(e instanceof Error ? e.message : "Não foi possível carregar clientes e materiais.");
        }
      });

    return () => {
      componenteAtivo = false;
    };
  }, []);

  const total = itens.reduce((soma, i) => soma + i.valorUnitario * i.quantidade, 0);

  function handleAdicionarItem() {
    const material = materiais.find((m) => m.nome === materialNome);
    const qtd = Number(quantidade);
    if (!material) {
      setErro("Selecione o material.");
      return;
    }
    if (!Number.isInteger(qtd) || qtd < 1) {
      setErro("Informe uma quantidade válida.");
      return;
    }

    const jaNoPedido = itens.find((i) => i.nomeMaterial === material.nome)?.quantidade ?? 0;
    if (jaNoPedido + qtd > material.quantidade) {
      setErro(`Estoque insuficiente: há ${material.quantidade} unidade(s) de ${material.nome}.`);
      return;
    }

    setItens((atuais) =>
      jaNoPedido
        ? atuais.map((i) =>
            i.nomeMaterial === material.nome ? { ...i, quantidade: i.quantidade + qtd } : i,
          )
        : [
            ...atuais,
            { nomeMaterial: material.nome, quantidade: qtd, valorUnitario: Number(material.valor) },
          ],
    );
    setMaterialNome("");
    setQuantidade("1");
    setErro("");
  }

  function handleRemoverItem(nomeMaterial: string) {
    setItens((atuais) => atuais.filter((i) => i.nomeMaterial !== nomeMaterial));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!clienteNome) {
      setErro("Selecione o cliente.");
      return;
    }
    if (itens.length === 0) {
      setErro("Adicione ao menos um item ao pedido.");
      return;
    }

    setSalvando(true);
    try {
      await criarPedido({
        clienteNome,
        dataVencimento,
        formaPagamento,
        itens: itens.map(({ nomeMaterial, quantidade }) => ({ nomeMaterial, quantidade })),
      });
      navigate("/pedidos");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar o pedido.");
      setSalvando(false);
    }
  }

  return (
    <main className="pagina-cadastro">
      <form className="cartao-cadastro" onSubmit={handleSubmit}>
        <CabecalhoPagina
          titulo="Novo pedido"
          descricao="Escolha o cliente, adicione os materiais e defina pagamento e vencimento."
        />

        <div className="campo">
          <label htmlFor="pedido-cliente">Cliente</label>
          <select
            id="pedido-cliente"
            required
            value={clienteNome}
            onChange={(e) => setClienteNome(e.target.value)}
          >
            <option value="">Selecione o cliente</option>
            {clientes.map((c) => (
              <option key={c.cnpj} value={c.nome}>
                {c.nome}
                {c.categoria === "VIP" ? " (VIP)" : ""}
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
            min={amanha()}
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
              value={materialNome}
              onChange={(e) => setMaterialNome(e.target.value)}
            >
              <option value="">Selecione o material</option>
              {materiais.map((m) => (
                <option key={m.nome} value={m.nome}>
                  {m.nome} · {moeda(Number(m.valor))} · {m.quantidade} em estoque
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

        {itens.length > 0 && (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Material</th>
                  <th className="numero">Qtd.</th>
                  <th className="numero">Valor unit.</th>
                  <th className="numero">Subtotal</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {itens.map((item) => (
                  <tr key={item.nomeMaterial}>
                    <td>{item.nomeMaterial}</td>
                    <td className="numero">{item.quantidade}</td>
                    <td className="numero">{moeda(item.valorUnitario)}</td>
                    <td className="numero">{moeda(item.valorUnitario * item.quantidade)}</td>
                    <td>
                      <Botao variante="perigo" onClick={() => handleRemoverItem(item.nomeMaterial)}>
                        Remover
                      </Botao>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={3}>Total</th>
                  <th className="numero">{moeda(total)}</th>
                  <th></th>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={() => navigate("/pedidos")}>
            Cancelar
          </Botao>

          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar pedido"}
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroPedido;
