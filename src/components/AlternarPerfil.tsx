import type { Perfil } from "../types/Perfil.ts";
import { NOME_PERFIL } from "../perfil/permissoes.ts";
import { usePerfil } from "../perfil/PerfilContext.ts";

const PERFIS: Perfil[] = ["vendedor", "gerente"];

function AlternarPerfil() {
  const { perfil, alterarPerfil } = usePerfil();

  return (
    <div className="alternar-perfil" role="radiogroup" aria-label="Visão do sistema">
      {PERFIS.map((opcao) => (
        <button
          key={opcao}
          type="button"
          role="radio"
          aria-checked={perfil === opcao}
          className="alternar-perfil-opcao"
          onClick={() => alterarPerfil(opcao)}
        >
          {NOME_PERFIL[opcao]}
        </button>
      ))}
    </div>
  );
}

export default AlternarPerfil;
