import { useState } from "react";
import { Link } from "react-router";
import type { Material } from "../../types/Material.ts";
import { listarMateriais, removerMaterial } from "../../services/materialStorage.ts";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

// Componente para listar materiais
function ListarMaterial() {
  // Estado para armazenar a lista de materiais e o termo de busca
  const [materiais, setMateriais] = useState<Material[]>(listarMateriais);
  const [busca, setBusca] = useState("");

  // Tira acentos, espaços e deixa minúsculo ("  Cabo Elétrico " -> "cabo eletrico")
  const normalizar = (texto?: string | null): string =>
    (texto ?? "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim();

  const termo = normalizar(busca);

  // Filtra por nome (busca vazia mostra todos)
  const filtrados = materiais.filter((m) => normalizar(m.nome).includes(termo));

  // Função para remover um material da lista.
  function handleRemover(material: Material) {
    if (!confirm(`Remover o material "${material.nome}"?`)) return;
    removerMaterial(material.id);
    setMateriais(listarMateriais());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <div className="lista-topo">
          <h1>Materiais</h1>
          <Link className="botao-principal" to="/materiais/novo">
            Novo material
          </Link>
        </div>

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
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((material) => (
                  <tr key={material.id}>
                    <td>{material.nome}</td>
                    <td>{moeda.format(material.valor)}</td>
                    <td>{material.quantidade}</td>
                    <td>{new Date(material.criadoEm).toLocaleDateString("pt-BR")}</td>
                    <td>
                      <button
                        type="button"
                        className="botao-remover"
                        onClick={() => handleRemover(material)}
                      >
                        Remover
                      </button>
                    </td>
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
