import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import { atualizarGerente, buscarGerente } from "../../services/gerenteService.ts";
import type { AtualizarGerente, Gerente } from "../../types/Gerente.ts";
import GerenteForm, {
  type GerenteFormValues,
} from "./GerenteForm.tsx";

function EditarGerente() {
  const navigate = useNavigate();
  const { cpf = "" } = useParams();
  const [gerente, setGerente] = useState<Gerente | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let componenteAtivo = true;

    buscarGerente(cpf)
      .then((dados) => {
        if (componenteAtivo) setGerente(dados);
      })
      .catch((error: unknown) => {
        if (componenteAtivo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar o gerente.",
          );
        }
      })
      .finally(() => {
        if (componenteAtivo) setCarregando(false);
      });

    return () => {
      componenteAtivo = false;
    };
  }, [cpf]);

  async function handleSubmit(form: GerenteFormValues) {
    const dados: AtualizarGerente = {
      nome: form.nome,
      email: form.email,
      telefone: form.telefone,
    };

    await atualizarGerente(cpf, dados);
    navigate("/gerentes");
  }

  if (carregando) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <p className="lista-vazia">Carregando gerente...</p>
        </section>
      </main>
    );
  }

  if (erro || !gerente) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <CabecalhoPagina titulo="Editar gerente" />
          <p className="mensagem-erro" role="alert">
            {erro || "Gerente não encontrado."}
          </p>
          <div className="acoes-cadastro">
            <BotaoLink variante="secundario" to="/gerentes">
              Voltar para gerentes
            </BotaoLink>
          </div>
        </section>
      </main>
    );
  }

  return (
    <GerenteForm
      key={gerente.cpf}
      modo="edicao"
      gerente={gerente}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/gerentes")}
    />
  );
}

export default EditarGerente;
