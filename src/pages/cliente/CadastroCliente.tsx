import { useState } from "react";
import { useNavigate } from "react-router";
import type { Cliente } from "../../types/Cliente.ts";
import { gravar } from "../../services/clienteService.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { formatarCnpj, formatarTelefone } from "../../utils/formatar.ts";

function CadastroCliente() {
  const navigate = useNavigate();
  const novo: Cliente = { nome: "", email: "", telefone: "", limite: 0, cnpj: "", categoria: "BASICO" }
  const [form, setForm] = useState<Cliente>(novo);
  function set<K extends keyof Cliente>(campo: K, valor: Cliente[K]) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
  }
  function digitos(cnpj: string) {
    return cnpj.replace(/\D/g, "").slice(0, 14);
  }
  function handlePost(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const dados = new FormData(e.currentTarget);
    const cliente: Cliente = {
      nome: String(dados.get('nome')),
      email: String(dados.get('email')),
      telefone: String(dados.get('telefone')),
      cnpj: String(dados.get('cnpj')),
      limite: Number(dados.get('limite')),
      categoria: dados.get('categoria') as Cliente['categoria'],
    }

    gravar(cliente)
    navigate("/clientes");

  }

  return (
    <main className="pagina-cadastro">
      <form
        className="cartao-cadastro"
        onSubmit={handlePost}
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
              onChange={(e) => set("nome", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-telefone">Telefone</label>
            <input
              id="cliente-telefone"
              type="tel"
              required
              placeholder="+55 (00) 00000-0000"
              maxLength={19}
              value={formatarTelefone(form.telefone)}
              onChange={(e) => set("telefone", e.target.value.replace(/\D/g, "").slice(0, 13))}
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
              value={formatarCnpj(form.cnpj)}
              onChange={(e) => set("cnpj", digitos(e.target.value))}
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
              value={form.limite}
              onChange={(e) => set("limite", Number(e.target.value))}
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
              onChange={(e) => set("email", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-categoria">Categoria</label>
            <select
              id="cliente-categoria"
              value={form.categoria}
              onChange={(e) => set("categoria", e.target.value as Cliente["categoria"])}
            >
              <option value="VIP">VIP</option>
              <option value="BASICO">Básico</option>
            </select>
          </div>
        </div>

        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={() => navigate("/clientes")}>
            Cancelar
          </Botao>
          <Botao type="submit" onClick={() => gravar(form)}>
            Salvar cliente
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroCliente;
