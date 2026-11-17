import { useState } from "react";
import { useNavigate } from "react-router";
import type { NovoGerente } from "../../types/Gerente.ts";
import { salvarGerente } from "../../services/gerenteStorage.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { MENSAGEM_TELEFONE_INVALIDO, mascararTelefone, telefoneValido } from "../../utils/telefone.ts";

const VAZIO: NovoGerente = { nome: "", telefone: "", email: "", cpf: 0 };

function formatarCpf(digitos: string): string {
  return digitos
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function CadastroGerente() {
  const navigate = useNavigate();
  const [form, setForm] = useState<NovoGerente>(VAZIO);
  const [erro, setErro] = useState("");

  const [cpf, setCpf] = useState("");

  function atualizar<K extends keyof NovoGerente>(
    campo: K,
    valor: NovoGerente[K],
  ) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  function handleCpfChange(event: React.ChangeEvent<HTMLInputElement>) {
    const apenasDigitos = event.target.value.replace(/\D/g, "").slice(0, 11);
    setCpf(apenasDigitos);
  }

  function handleSubmit() {
    if (!form.nome.trim()) {
      setErro("Informe o nome de gerente.");
      return;
    }
    if (!telefoneValido(form.telefone)) {
      setErro(MENSAGEM_TELEFONE_INVALIDO);
      return;
    }
    salvarGerente({
      ...form,
      nome: form.nome.trim(),
      email: form.email.trim(),
      telefone: form.telefone.trim(),
      cpf: Number(cpf),
    });
    navigate("/gerentes");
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
          titulo="Novo gerente"
          descricao="Informe os dados de contato do gerente."
        />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="gerente-nome">Nome</label>
            <input
              id="gerente-nome"
              type="text"
              required
              placeholder="Digite o nome do gerente"
              value={form.nome}
              onChange={(e) => atualizar("nome", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="gerente-email">Email</label>
            <input
              id="gerente-email"
              type="email"
              required
              placeholder="gerente@exemplo.com"
              value={form.email}
              onChange={(e) => atualizar("email", e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="gerente-telefone">Telefone</label>
            <input
              id="gerente-telefone"
              type="tel"
              required
              placeholder="(00) 00000-0000"
              value={form.telefone}
              maxLength={15}
              onChange={(e) => atualizar("telefone", mascararTelefone(e.target.value))}
            />
          </div>

          <div className="campo">
            <label htmlFor="gerente-cpf">CPF</label>
            <input
              id="gerente-cpf"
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
          <Botao variante="secundario" onClick={() => navigate("/gerentes")}>
            Cancelar
          </Botao>

          <Botao type="submit">
            Salvar gerente
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default CadastroGerente;
