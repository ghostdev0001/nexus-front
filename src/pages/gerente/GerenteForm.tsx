import { useState, type SubmitEvent } from "react";
import type { Gerente } from "../../types/Gerente.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import { mascararTelefone } from "../../utils/telefone.ts";

export interface GerenteFormValues extends Gerente {
  senha: string;
}

interface GerenteFormProps {
  modo: "cadastro" | "edicao";
  gerente?: Gerente;
  onSubmit: (dados: GerenteFormValues) => Promise<void>;
  onCancel: () => void;
}

function formatarCpf(cpf: string): string {
  const digitos = cpf.replace(/\D/g, "").slice(0, 11);

  return digitos
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d{1,2})$/, "$1.$2.$3-$4");
}

function telefoneNacional(telefone: string): string {
  const digitos = telefone.replace(/\D/g, "");
  const semCodigoPais = digitos.startsWith("55") ? digitos.slice(2) : digitos;
  return semCodigoPais.slice(0, 11);
}

function GerenteForm({
  modo,
  gerente,
  onSubmit,
  onCancel,
}: GerenteFormProps) {
  const [form, setForm] = useState<GerenteFormValues>({
    nome: gerente?.nome ?? "",
    email: gerente?.email ?? "",
    telefone: telefoneNacional(gerente?.telefone ?? ""),
    cpf: gerente?.cpf ?? "",
    senha: "",
  });
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  function atualizar<K extends keyof GerenteFormValues>(
    campo: K,
    valor: GerenteFormValues[K],
  ) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setSalvando(true);

    try {
      await onSubmit({
        ...form,
        nome: form.nome.trim(),
        email: form.email.trim(),
        telefone: "55" + form.telefone.replace(/\D/g, ""),
      });
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar o gerente.",
      );
    } finally {
      setSalvando(false);
    }
  }

  const cadastrando = modo === "cadastro";

  return (
    <main className="pagina-cadastro">
      <form
        className="cartao-cadastro"
        onSubmit={handleSubmit}
        aria-busy={salvando}
      >
        <CabecalhoPagina
          titulo={cadastrando ? "Novo gerente" : "Editar gerente"}
          descricao={
            cadastrando
              ? "Preencha os dados para cadastrar um gerente."
              : "Atualize os dados de " + (gerente?.nome ?? "gerente") + "."
          }
        />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="gerente-nome">Nome</label>
            <input
              id="gerente-nome"
              type="text"
              minLength={3}
              maxLength={100}
              autoComplete="name"
              placeholder="Digite o nome do gerente"
              value={form.nome}
              onChange={(event) => atualizar("nome", event.target.value)}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="gerente-email">E-mail</label>
            <input
              id="gerente-email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="gerente@exemplo.com"
              value={form.email}
              onChange={(event) => atualizar("email", event.target.value)}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="gerente-telefone">Telefone celular</label>
            <input
              id="gerente-telefone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={15}
              pattern="[(][1-9]{2}[)] 9[0-9]{4}-[0-9]{4}"
              title="Informe um celular com DDD no formato (48) 99999-9999."
              placeholder="(48) 99999-9999"
              value={mascararTelefone(form.telefone)}
              onChange={(event) =>
                atualizar(
                  "telefone",
                  event.target.value.replace(/\D/g, "").slice(0, 11),
                )
              }
              required
            />
            <small>O código do país +55 será enviado automaticamente.</small>
          </div>

          <div className="campo">
            <label htmlFor="gerente-cpf">CPF</label>
            <input
              id="gerente-cpf"
              type="text"
              inputMode="numeric"
              maxLength={14}
              pattern="[0-9]{3}[.][0-9]{3}[.][0-9]{3}-[0-9]{2}"
              title="Informe os 11 números do CPF."
              placeholder="000.000.000-00"
              value={formatarCpf(form.cpf)}
              onChange={(event) =>
                atualizar(
                  "cpf",
                  event.target.value.replace(/\D/g, "").slice(0, 11),
                )
              }
              readOnly={!cadastrando}
              required
            />
            {!cadastrando && (
              <small>O CPF identifica o gerente e não pode ser alterado.</small>
            )}
          </div>

          {cadastrando && (
            <div className="campo">
              <label htmlFor="gerente-senha">Senha</label>
              <input
                id="gerente-senha"
                type="password"
                autoComplete="new-password"
                minLength={12}
                placeholder="Mínimo de 12 caracteres"
                value={form.senha}
                onChange={(event) => atualizar("senha", event.target.value)}
                required
              />
            </div>
          )}
        </div>

        {erro && (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        )}

        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={onCancel} disabled={salvando}>
            Cancelar
          </Botao>
          <Botao type="submit" disabled={salvando}>
            {salvando
              ? "Salvando..."
              : cadastrando
                ? "Cadastrar gerente"
                : "Salvar alterações"}
          </Botao>
        </div>
      </form>
    </main>
  );
}

export default GerenteForm;
