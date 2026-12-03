import { useNavigate, useParams } from "react-router";
import { Botao, CabecalhoPagina } from "../../design/index.ts";
import type { Material } from "../../types/Material.ts";
import { useEffect, useState } from "react";
import { editar, lA } from "../../services/materialService.ts"

function EditarMaterial() {
  const navigate = useNavigate();
  const { nome: nomeOriginal = "" } = useParams();
  const m: Material = { nome: "", valor: 0, quantidade: 0 }
  const [form, setForm] = useState<Material>(m)
  const [erro, setErro] = useState("");

  useEffect(() => {
    let componenteAtivo = true;

    lA().then((dados) => {
      if (!componenteAtivo) return;
      const material = dados.find((item) => item.nome === nomeOriginal);
      if (material) {
        setForm(material);
      } else {
        setErro("Material não encontrado.");
      }
    });

    return () => {
      componenteAtivo = false;
    };
  }, [nomeOriginal]);

  function set<K extends keyof Material>(campo: K, valor: Material[K]) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
  }


  async function hnd(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    try {
      await editar({ ...form, nome: form.nome.trim() }, nomeOriginal);
      navigate("/materiais");
    } catch (e) {
      console.error(e)
      setErro("Não foi possível salvar as alterações.");
    }
  }

  return (
    <main className="pagina-cadastro">
      <form className="cartao-cadastro" onSubmit={hnd}>
        <CabecalhoPagina titulo="Editar material" descricao={nomeOriginal} />

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="material-nome">Nome</label>
            <input
              id="material-nome"
              type="text"
              required
              value={form.nome}
              onChange={(e) => set("nome", e.target.value)}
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
              value={form.valor}
              onChange={(e) => set("valor", Number(e.target.value))}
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
              value={form.quantidade}
              onChange={(e) => set("quantidade", Number(e.target.value))}
            />
          </div>
        </div>

        {erro && <p className="mensagem-erro">{erro}</p>}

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
