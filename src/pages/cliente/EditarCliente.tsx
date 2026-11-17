import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { NovoCliente } from "../../types/Cliente.ts";
import { atualizarCliente, buscarCliente } from "../../services/clienteStorage.ts";
import { cnpj as formatarCnpj } from "../../utils/formatar.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { MENSAGEM_TELEFONE_INVALIDO, mascararTelefone, telefoneValido } from "../../utils/telefone.ts";

function EditarCliente() {
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const [cliente] = useState(() => buscarCliente(id));
  const [erro, setErro] = useState("");
  const [form, setForm] = useState<NovoCliente | null>(() => {
    if (!cliente) return null;
    const { nome, telefone, email, tipo, cnpj, limiteCredito } = cliente;
    return { nome, telefone, email, tipo, cnpj, limiteCredito };
  });

  if (!cliente || !form) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <Link className="link-voltar" to="/clientes">← Clientes</Link>
          <p className="lista-vazia">Cliente não encontrado.</p>
        </section>
      </main>
    );
  }

  function atualizar<K extends keyof NovoCliente>(campo: K, valor: NovoCliente[K]) {
    setForm((atual) => (atual ? { ...atual, [campo]: valor } : atual));
  }

  function handleSubmit(evento: React.FormEvent) {
    evento.preventDefault();
    if (!form) return;
    if (!telefoneValido(form.telefone)) {
      setErro(MENSAGEM_TELEFONE_INVALIDO);
      return;
    }
    atualizarCliente(id, { ...form, nome: form.nome.trim(), email: form.email.trim() });
    navigate("/clientes");
  }

  return (
    <main className="pagina-cadastro">
      <form className="cartao-cadastro" onSubmit={handleSubmit}>
        <CabecalhoPagina titulo="Editar cliente" descricao={cliente.nome} />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="cliente-nome">Nome</label>
            <input
              id="cliente-nome"
              type="text"
              required
              value={form.nome}
              onChange={(e) => atualizar("nome", e.target.value)}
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
              onChange={(e) =>
                atualizar("cnpj", Number(e.target.value.replace(/\D/g, "").slice(-14)) || 0)
              }
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-telefone">Telefone</label>
            <input
              id="cliente-telefone"
              type="tel"
              required
              value={form.telefone}
              maxLength={15}
              onChange={(e) => atualizar("telefone", mascararTelefone(e.target.value))}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-email">Email</label>
            <input
              id="cliente-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => atualizar("email", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-limite">Limite de crédito (R$)</label>
            <input
              id="cliente-limite"
              type="number"
              min="0"
              step="0.01"
              value={form.limiteCredito || ""}
              onChange={(e) => atualizar("limiteCredito", parseFloat(e.target.value) || 0)}
            />
          </div>

          <div className="campo">
            <label htmlFor="cliente-tipo">Categoria</label>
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
          <Botao type="submit">Salvar alterações</Botao>
        </div>
      </form>
    </main>
  );
}

export default EditarCliente;
