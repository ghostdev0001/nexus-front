import { useNavigate } from "react-router";
import { cadastrarGerente } from "../../services/gerenteService.ts";
import GerenteForm, {
  type GerenteFormValues,
} from "./GerenteForm.tsx";

function CadastroGerente() {
  const navigate = useNavigate();

  async function handleSubmit(dados: GerenteFormValues) {
    await cadastrarGerente(dados);
    navigate("/gerentes");
  }

  return (
    <GerenteForm
      modo="cadastro"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/gerentes")}
    />
  );
}

export default CadastroGerente;
