import { useState } from "react";
import { useNavigate } from "react-router";
import { salvarMaterial } from "../../services/materialStorage.ts";

function CadastroMaterial() {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [erro, setErro] = useState("");



  // Função para lidar com o envio do formulário.
  // Ela verifica se os campos "nome", "valor" e "quantidade" estão preenchidos corretamente e, se não estiverem, define uma mensagem de erro.
  function handleSubmit() {
    if (!nome.trim()) {
      setErro("Informe o nome do material.");
      return;
    }

    
    const valorNum = Number(valor.replace(",", "."));
    if (valor === "" || Number.isNaN(valorNum) || valorNum < 0) {
      setErro("Informe um valor válido.");
      return;
    }
    
    const quantidadeNum = Number(quantidade);
    salvarMaterial({ nome: nome.trim(), valor: valorNum, quantidade: quantidadeNum });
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
        <h1>Cadastrar material</h1>

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="material-nome">Nome</label>
            <input
              id="material-nome"
              type="text"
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
              placeholder="0"
              min="0"
              step="1"
              value={quantidade}
            />
          </div>

          <div className="campo">
            <span id="foto-label">Foto do material</span>

            <div
              className="quadro-foto"
              role="img"
              aria-labelledby="foto-label"
            >
              <span>Espaço para foto</span>
            </div>
          </div>
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <button type="button" className="botao-secundario" onClick={() => navigate("/materiais")}>
            Cancelar
          </button>

          <button type="submit" className="botao-principal">
            Cadastrar material
          </button>
        </div>
      </form>
    </main>
  );
}

export default CadastroMaterial;
