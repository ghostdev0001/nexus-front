import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import type { Material } from "../../types/Material.ts";
import { lA, r } from "../../services/materialService.ts";
import { moeda, quantidade } from "../../utils/formatar.ts";

function ListarMaterial() {
  const navigate = useNavigate()
  const [materiais, setMateriais] = useState<Material[]>([]);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let componenteAtivo = true;

    lA()
      .then((dados) => {
        if (componenteAtivo) setMateriais(dados);
      })
      .catch((e: unknown) => console.error(e));

    return () => {
      componenteAtivo = false;
    };
  }, [recarga]);

  async function remover(nome: string) {
    try {
      await r(nome);
      setRecarga((n) => n + 1);
    } catch (e) {
      console.error(e)
    }
  }

  return (

    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Materiais"
          descricao="Catálogo de materiais com preço e estoque."
          acao={<BotaoLink to="/materiais/novo">Novo material</BotaoLink>}
        />
      </section>

      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Valor</th>
              <th>Quantidade</th>
              <th aria-label="Ações"></th>
            </tr>
          </thead>
          <tbody>
            {materiais.map((material) => (
              <tr key={material.nome}>
                <td>{material.nome}</td>
                <td>{moeda(material.valor)}</td>
                <td>{quantidade(material.quantidade)}</td>
                <td>
                  <div className="acoes-linha">
                    <Botao variante="secundario"
                      onClick={() => navigate(`/materiais/${encodeURIComponent(material.nome)}`)}>
                      Editar
                    </Botao>
                    <Botao
                      variante="perigo"
                      onClick={() => remover(material.nome)}>
                      Remover
                    </Botao>
                  </div>
                </td>
              </tr>
            ))}

          </tbody>
        </table>
      </div>
    </main>
  )
}

export default ListarMaterial;
