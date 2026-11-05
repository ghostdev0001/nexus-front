import { useState } from "react";
import { useNavigate } from "react-router";
import { salvarMaterial } from "../../services/materialStorage.ts";

function CadastroMaterial() {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [erro, setErro] = useState("");

  // Valida a quantidade: retorna uma mensagem de erro ou null se estiver válida.
  // A quantidade não pode ser negativa e precisa ser um número inteiro.
  function validarQuantidade(valorQuantidade: string): string | null {
    if (valorQuantidade.trim() === "") {
      return "Informe a quantidade.";
    }
    const numero = Number(valorQuantidade);
    if (Number.isNaN(numero)) {
      return "Informe uma quantidade válida.";
    }
    if (numero < 0) {
      return "A quantidade não pode ser negativa.";
    }
    if (!Number.isInteger(numero)) {
      return "A quantidade deve ser um número inteiro.";
    }
    return null;
  }

  // Impede que um valor negativo seja digitado no campo de quantidade.
  function handleQuantidadeChange(novoValor: string) {
    if (novoValor.includes("-") || Number(novoValor) < 0) {
      setErro("A quantidade não pode ser negativa.");
      return;
    }
    setErro("");
    setQuantidade(novoValor);
  }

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
    const erroQuantidade = validarQuantidade(quantidade);
    if (erroQuantidade) {
      setErro(erroQuantidade);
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
              step="0.01"
              min="0"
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
              onKeyDown={(e) => {
                if (e.key === "-") e.preventDefault();
              }}
              onChange={(e) => handleQuantidadeChange(e.target.value)}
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
