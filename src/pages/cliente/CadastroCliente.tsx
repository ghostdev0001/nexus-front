import { useState } from "react";
import { useNavigate } from "react-router";
import type { NovoCliente } from "../../types/Cliente.ts";
import { salvarCliente } from "../../services/clienteStorage.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { MENSAGEM_TELEFONE_INVALIDO, mascararTelefone, telefoneValido } from "../../utils/telefone.ts";

const VAZIO: NovoCliente = { nome: "", telefone: "", email: "", tipo: "basico", cnpj: 0, limiteCredito: 0 };

function formatarCnpj(digitos: string): string {
  return digitos
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function CadastroCliente() {
  const navigate = useNavigate();
  const [form, setForm] = useState<NovoCliente>(VAZIO);
  const [erro, setErro] = useState("");

  const [cnpj, setCnpj] = useState("");

  function atualizar<K extends keyof NovoCliente>(campo: K, valor: NovoCliente[K]) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  function handleCnpjChange(event: React.ChangeEvent<HTMLInputElement>) {
    const apenasDigitos = event.target.value.replace(/\D/g, "").slice(0, 14);
    setCnpj(apenasDigitos);
  }

  function handleSubmit() {
    if (!form.nome.trim()) {
      setErro("Informe o nome do cliente.");
      return;
    }
    if (!telefoneValido(form.telefone)) {
      setErro(MENSAGEM_TELEFONE_INVALIDO);
      return;
    }
    salvarCliente({ ...form, nome: form.nome.trim(), email: form.email.trim(), cnpj: Number(cnpj), limiteCredito: form.limiteCredito });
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
        <CabecalhoPagina
          titulo="Novo cliente"
          descricao="Preencha os dados do cliente. O limite de crédito vale para pedidos pagos no limite."
        />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="cliente-nome">Nome</label>
            <input
              id="cliente-nome"
              type="text"
              required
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
              required
              placeholder="(00) 00000-0000"
              value={form.telefone}
              maxLength={15}
              onChange={(e) => atualizar("telefone", mascararTelefone(e.target.value))}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-cnpj">CNPJ</label>
            <input
              id="cliente-cnpj"
              type="text"
              required
              inputMode="numeric"
              maxLength={18}
              placeholder="00.000.000/0000-00"
              value={formatarCnpj(cnpj)}
              onChange={handleCnpjChange}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-limite">Limite de Crédito (R$)</label>
            <input
              id="cliente-limite"
              type="number"
              required
              inputMode="decimal"
              placeholder="0,00"
              step="0.01"
              value={form.limiteCredito || ""}
              onChange={(e) => atualizar("limiteCredito", parseFloat(e.target.value) || 0)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-email">Email</label>
            <input
              id="cliente-email"
              type="email"
              required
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
          <Botao variante="secundario" onClick={() => navigate("/clientes")}>
            Cancelar
          </Botao>

          <Botao type="submit">
            Salvar cliente
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroCliente;
