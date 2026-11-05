import { useState } from "react";
import { useNavigate } from "react-router";
import type { NovoCliente } from "../../types/Cliente.ts";
import { salvarCliente } from "../../services/clienteStorage.ts";


//
const VAZIO: NovoCliente = { nome: "", telefone: "", email: "", tipo: "basico" };


// Componente para cadastro de clientes
// Ele renderiza um formulário com campos para nome, telefone, email e tipo do cliente,
// e possui funções para atualizar o estado do formulário e lidar com o envio do formulário.
function CadastroCliente() {
  const navigate = useNavigate();
  const [form, setForm] = useState<NovoCliente>(VAZIO);
  const [erro, setErro] = useState("");


  // Função para atualizar o estado do formulário sempre que um cliente digitar algo em um campo de entrada. 
  // Ela recebe o nome do campo e o valor digitado, e atualiza o estado do formulário com o novo valor.
  function atualizar<K extends keyof NovoCliente>(campo: K, valor: NovoCliente[K]) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  // Função para lidar com o envio do formulário. 
  // Ela verifica se o campo "nome" está vazio e, se estiver, define uma mensagem de erro.
  function handleSubmit() {
    if (!form.nome.trim()) {
      setErro("Informe o nome do cliente.");
      return;
    }
    salvarCliente({ ...form, nome: form.nome.trim(), email: form.email.trim() });
    navigate("/clientes");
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
        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="cliente-nome">Nome</label>
            <input
              id="cliente-nome"
              type="text"
              placeholder="Digite o nome do cliente"
              value={form.nome}
              onChange={(e) => atualizar("nome", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-telefone">Telefone</label>
            <input
              id="cliente-telefone"
              type="tel"
              placeholder="(00) 00000-0000"
              value={form.telefone}
              onChange={(e) => atualizar("telefone", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-email">Email</label>
            <input
              id="cliente-email"
              type="email"
              placeholder="cliente@exemplo.com"
              value={form.email}
              onChange={(e) => atualizar("email", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-tipo">Tipo do cliente</label>
            <select
              id="cliente-tipo"
              value={form.tipo}
              onChange={(e) => atualizar("tipo", e.target.value as NovoCliente["tipo"])}
            >
              <option value="vip">VIP</option>
              <option value="basico">Básico</option>
            </select>
          </div>
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <button type="button" className="botao-secundario" onClick={() => navigate("/clientes")}>
            Cancelar
          </button>

          <button type="submit" className="botao-principal">
            Cadastrar cliente
          </button>
        </div>
      </form>
    </main>
  );
}

export default CadastroCliente;
