import { useState } from "react";
import { useNavigate } from "react-router";
import { salvarMaterial } from "../../services/materialStorage.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

function CadastroMaterial() {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [erro, setErro] = useState("");

  function handleSubmit() {
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) {
      setErro("Informe o nome do material.");
      return;
    }

    const valorNum = Number(valor.replace(",", "."));
    if (valor === "" || Number.isNaN(valorNum) || valorNum < 0) {
      setErro("Informe um valor válido.");
      return;
    }

    const quantidadeNum = Number(quantidade);
    if (quantidade === "" || !Number.isInteger(quantidadeNum) || quantidadeNum < 0) {
      setErro("Informe uma quantidade inteira maior ou igual a zero.");
      return;
    }

    salvarMaterial({ nome: nomeLimpo, valor: valorNum, quantidade: quantidadeNum });
    navigate("/materiais");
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
          titulo="Novo material"
          descricao="Informe o nome, o preço unitário e a quantidade em estoque."
        />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="material-nome">Nome</label>
            <input
              id="material-nome"
              type="text"
              required
              placeholder="Digite o nome do material"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="material-valor">Valor (R$)</label>
            <input
              id="material-valor"
              type="number"
              required
              placeholder="0,00"
              min="0"
              step="0.01"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="material-quantidade">Quantidade</label>
            <input
              id="material-quantidade"
              type="number"
              required
              placeholder="0"
              min="0"
              step="1"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
            />
          </div>
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={() => navigate("/materiais")}>
            Cancelar
          </Botao>

          <Botao type="submit">
            Salvar material
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroMaterial;
