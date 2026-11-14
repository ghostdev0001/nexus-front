import { useState } from "react";
import { useNavigate } from "react-router";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

function CadastroMaterial() {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");
  const [quantidade, setQuantidade] = useState("");

  return (
    <main className="pagina-cadastro">
      <form
        className="cartao-cadastro"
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
