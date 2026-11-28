import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { editar } from "../../services/clienteService.ts";
import { formatarCnpj, formatarTelefone } from "../../utils/formatar.ts";
import type { Cliente } from "../../types/Cliente.ts";

function EditarCliente() {
  const navigate = useNavigate();
  const c: Cliente = { nome: "", email: "", telefone: "", limite: 0, cnpj: "", categoria: "" as Cliente["categoria"] }
  const [form, setForm] = useState<Cliente>(c)

  function set<K extends keyof Cliente>(campo: K, valor: Cliente[K]) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
  }
  function digitos(cnpj: string) {
    return cnpj.replace(/\D/g, "").slice(0, 14);
  }

  if (!c || !form) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <Link className="link-voltar" to="/clientes">← Clientes</Link>
          <p className="lista-vazia">Cliente não encontrado.</p>
        </section>
      </main>
    );
  }
  async function handleEditar(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    try {
      await editar(form);
      navigate("/clientes");
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <main className="pagina-cadastro">
      <form className="cartao-cadastro" onSubmit={handleEditar}>
        <CabecalhoPagina titulo="Editar cliente" descricao={c.nome} />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="cliente-nome">Nome</label>
            <input
              id="cliente-nome"
              type="text"
              required
              value={form.nome}
              onChange={(e) => set("nome", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-cnpj">CNPJ</label>
            <input
              id="cliente-cnpj"
              type="text"
              inputMode="numeric"
              maxLength={18}
              value={formatarCnpj(form.cnpj)}
              onChange={(e) => set("cnpj", digitos(e.target.value))} />
          </div>

          <div className="campo">
            <label htmlFor="cliente-telefone">Telefone</label>
            <input
              id="cliente-telefone"
              type="tel"
              required
              value={form.telefone}
              maxLength={19}
              onChange={(e) => set("telefone", formatarTelefone(e.target.value))}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-email">Email</label>
            <input
              id="cliente-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-limite">Limite de crédito (R$)</label>
            <input
              id="cliente-limite"
              type="number"
              min="0"
              step="0.01"
              value={form.limite || ""}
              onChange={(e) => set("limite", parseFloat(e.target.value))}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-categoria">Categoria</label>
            <select
              id="cliente-categoria"
              value={form.categoria}
              onChange={(e) => set("categoria", e.target.value as Cliente["categoria"])}
            >
              <option value="vip">VIP</option>
              <option value="basico">Básico</option>
            </select>
          </div>
        </div>
        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={() => navigate("/clientes")}>
            Cancelar
          </Botao>
          <Botao type="submit">Salvar alterações</Botao>
        </div>
      </form>
    </main>
  );
}

export default EditarCliente;
