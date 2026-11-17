import { useState } from "react";
import { useNavigate } from "react-router";
import type { NovoVendedor } from "../../types/Vendedor.ts";
import { salvarVendedor } from "../../services/vendedorStorage.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { MENSAGEM_TELEFONE_INVALIDO, mascararTelefone, telefoneValido } from "../../utils/telefone.ts";

const VAZIO: NovoVendedor = { nome: "", telefone: "", email: "", cpf: 0 };

function formatarCpf(digitos: string): string {
  return digitos
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function CadastroVendedor() {
  const navigate = useNavigate();
  const [form, setForm] = useState<NovoVendedor>(VAZIO);
  const [erro, setErro] = useState("");

  const [cpf, setCpf] = useState("");

  function atualizar<K extends keyof NovoVendedor>(
    campo: K,
    valor: NovoVendedor[K],
  ) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  function handleCpfChange(event: React.ChangeEvent<HTMLInputElement>) {
    const apenasDigitos = event.target.value.replace(/\D/g, "").slice(0, 11);
    setCpf(apenasDigitos);
  }

  function handleSubmit() {
    if (!form.nome.trim()) {
      setErro("Informe o nome do vendedor.");
      return;
    }
    if (!telefoneValido(form.telefone)) {
      setErro(MENSAGEM_TELEFONE_INVALIDO);
      return;
    }
    salvarVendedor({
      ...form,
      nome: form.nome.trim(),
      email: form.email.trim(),
      telefone: form.telefone.trim(),
      cpf: Number(cpf),
    });
    navigate("/vendedores");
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
          titulo="Novo vendedor"
          descricao="Informe os dados de contato do vendedor."
        />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="vendedor-nome">Nome</label>
            <input
              id="vendedor-nome"
              type="text"
              required
              placeholder="Digite o nome do vendedor"
              value={form.nome}
              onChange={(e) => atualizar("nome", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="vendedor-email">Email</label>
            <input
              id="vendedor-email"
              type="email"
              required
              placeholder="vendedor@exemplo.com"
              value={form.email}
              onChange={(e) => atualizar("email", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="vendedor-telefone">Telefone</label>
            <input
              id="vendedor-telefone"
              type="tel"
              required
              placeholder="(00) 00000-0000"
              value={form.telefone}
              maxLength={15}
              onChange={(e) => atualizar("telefone", mascararTelefone(e.target.value))}
            />
          </div>

          <div className="campo">
            <label htmlFor="vendedor-cpf">CPF</label>
            <input
              id="vendedor-cpf"
              type="text"
              required
              inputMode="numeric"
              maxLength={14}
              placeholder="128.704.879-08"
              value={formatarCpf(cpf)}
              onChange={handleCpfChange}
            />
          </div>
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={() => navigate("/vendedores")}>
            Cancelar
          </Botao>

          <Botao type="submit">
            Salvar vendedor
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroVendedor;
