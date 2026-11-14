import { useState } from "react";
import type { Material } from "../../types/Material.ts";
import { listarMateriais, removerMaterial } from "../../services/materialStorage.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";
import { usePerfil } from "../../perfil/PerfilContext.ts";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function ListarMaterial() {
  const [materiais, setMateriais] = useState<Material[]>(listarMateriais);
  const [busca, setBusca] = useState("");
  const { pode } = usePerfil();
  const podeGerenciar = pode("material:gerenciar");

  const normalizar = (texto?: string | null): string =>
    (texto ?? "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim();

  const termo = normalizar(busca);

  const filtrados = materiais.filter((m) => normalizar(m.nome).includes(termo));

  function handleRemover(material: Material) {
    if (!confirm(`Remover o material "${material.nome}"?`)) return;
    removerMaterial(material.id);
    setMateriais(listarMateriais());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Materiais"
          descricao="Catálogo de materiais com preço e estoque."
          acao={podeGerenciar && <BotaoLink to="/materiais/novo">Novo material</BotaoLink>}
        />

        <div className="campo">
          <label htmlFor="busca-material">Buscar</label>
          <input
            id="busca-material"
            type="search"
            placeholder="Nome do material"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {filtrados.length === 0 ? (
          <p className="lista-vazia">
            {materiais.length === 0
              ? "Nenhum material cadastrado ainda."
              : "Nenhum material encontrado para essa busca."}
          </p>
        ) : (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Valor</th>
                  <th>Quantidade</th>
                  <th>Cadastrado em</th>
                  {podeGerenciar && <th aria-label="Ações"></th>}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((material) => (
                  <tr key={material.id}>
                    <td>{material.nome}</td>
                    <td>{moeda.format(material.valor)}</td>
                    <td>{material.quantidade}</td>
                    <td>{new Date(material.criadoEm).toLocaleDateString("pt-BR")}</td>
                    {podeGerenciar && (
                      <td>
                        <div className="acoes-linha">
                          <BotaoLink variante="secundario" to={`/materiais/${material.id}/editar`}>
                            Editar
                          </BotaoLink>
                          <Botao
                            variante="perigo"
                            onClick={() => handleRemover(material)}
                          >
                            Remover
                          </Botao>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default ListarMaterial;
