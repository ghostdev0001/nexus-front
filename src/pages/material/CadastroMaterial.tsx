import { useState } from "react";
import { useNavigate } from "react-router";
import { salvar } from "../../services/materialService.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { isN } from "../../utils/formatar.ts";

function CadastroMaterial() {
  const navigate = useNavigate()
  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");
  const [estoque, setEstoque] = useState("");
  const [erro, setErro] = useState("");

  function hnd() {
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) {
      setErro("Informe o nome do material.");
      return;
    }
    if (!(isN(valor) || !isN(estoque))) {
      setErro("Informe números válidos.")
      return
    }
    salvar({ nome: nomeLimpo, valor: Number(valor), estoque: Number(estoque) });
    navigate("/materiais");
  }

  return (
    <main className="pagina-cadastro">
      <form
        className="cartao-cadastro"
        onSubmit={(e) => {
          e.preventDefault();
          hnd();
        }}
      >
        <CabecalhoPagina
          titulo="Novo material"
          descricao="Informe o nome, o preço unitário e a estoque em estoque."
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
            <label htmlFor="material-estoque">Estoque</label>
            <input
              id="material-estoque"
              type="number"
              required
              placeholder="0"
              min="0"
              step="1"
              value={estoque}
              onChange={(e) => setEstoque(e.target.value)}
            />
          </div>
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <Botao variante="secundario"
            onClick={() => navigate("/materiais")}>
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
