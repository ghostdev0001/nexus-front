import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { atualizarMaterial, buscarMaterial } from "../../services/materialStorage.ts";
import { Botao, CabecalhoPagina } from "../../design/index.ts";

function EditarMaterial() {
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const [material] = useState(() => buscarMaterial(id));

  const [nome, setNome] = useState(material?.nome ?? "");
  const [valor, setValor] = useState(String(material?.valor ?? ""));
  const [quantidade, setQuantidade] = useState(String(material?.quantidade ?? ""));

  if (!material) {
    return (
      <main className="pagina-cadastro">
        <section className="cartao-cadastro">
          <Link className="link-voltar" to="/materiais">← Materiais</Link>
          <p className="lista-vazia">Material não encontrado.</p>
        </section>
      </main>
    );
  }

  function handleSubmit(evento: React.FormEvent) {
    evento.preventDefault();
    atualizarMaterial(id, { nome: nome.trim(), valor: Number(valor), quantidade: Number(quantidade) });
    navigate("/materiais");
  }

  return (
    <main className="pagina-cadastro">
      <form className="cartao-cadastro" onSubmit={handleSubmit}>
        <CabecalhoPagina titulo="Editar material" descricao={material.nome} />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="material-nome">Nome</label>
            <input
              id="material-nome"
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="material-valor">Valor (R$)</label>
            <input
              id="material-valor"
              type="number"
              required
              min="0"
              step="0.01"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="material-quantidade">Quantidade</label>
            <input
              id="material-quantidade"
              type="number"
              required
              min="0"
              step="1"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
            />
          </div>
        </div>

        <div className="acoes-cadastro">
          <Botao variante="secundario" onClick={() => navigate("/materiais")}>
            Cancelar
          </Botao>
          <Botao type="submit">Salvar alterações</Botao>
        </div>
      </form>
    </main>
  );
}

export default EditarMaterial;
