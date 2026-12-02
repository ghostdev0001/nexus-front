import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import type { Material } from "../../types/Material.ts";
import { lA, r } from "../../services/materialService.ts";

function ListarMaterial() {
  const navigate = useNavigate()
  const [materiais, setMateriais] = useState<Material[]>([]);

  async function load() {
    try {
      const dados = await lA();
      setMateriais(dados);
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    load()
  }, [])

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
                <td>{material.valor}</td>
                <td>{material.estoque}</td>
                <td>
                  <div className="acoes-linha">
                    <Botao variante="secundario"
                      onClick={() => navigate(`/materiais/${material.nome}`)}>
                      Editar
                    </Botao>
                    <Botao
                      variante="perigo"
                      onClick={() => { r(material.nome) }}>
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
