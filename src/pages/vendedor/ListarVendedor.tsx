import { useState } from "react";
import type { Vendedor } from "../../types/Vendedor.ts";
import { listarVendedores, removerVendedor, } from "../../services/vendedorStorage.ts";
import { Botao, BotaoLink, CabecalhoPagina } from "../../design/index.ts";

function formatarCpf(cpf: number | string): string {
  return String(cpf)
    .padStart(11, "0")
    .replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

function ListarVendedores() {
  const [vendedores, setVendedores] = useState<Vendedor[]>(listarVendedores);
  const [busca, setBusca] = useState("");

  const normalizar = (texto?: string | null): string =>
    (texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

  const termo = normalizar(busca);

  const filtrados = vendedores.filter((m) => normalizar(m.nome).includes(termo));

  function handleRemover(vendedor: Vendedor) {
    removerVendedor(vendedor.id);
    setVendedores(listarVendedores());
  }

  return (
    <main className="pagina-lista">
      <section className="cartao-lista">
        <CabecalhoPagina
          titulo="Vendedores"
          descricao="Equipe de vendedores que registram clientes e pedidos."
          acao={<BotaoLink to="/vendedores/novo">Novo vendedor</BotaoLink>}
        />

        <div className="campo">
          <label htmlFor="busca-vendedor">Buscar</label>
          <input
            id="busca-vendedor"
            type="search"
            placeholder="Nome do vendedor"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {filtrados.length === 0 ? (
          <p className="lista-vazia">
            {vendedores.length === 0
              ? "Nenhum vendedor cadastrado ainda."
              : "Nenhum vendedor encontrado para essa busca."}
          </p>
        ) : (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Telefone</th>
                  <th>CPF</th>
                  <th>Criado Em</th>
                  <th aria-label="Ações"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((vendedor) => (
                  <tr key={vendedor.id}>
                    <td>{vendedor.nome}</td>
                    <td>{vendedor.email}</td>
                    <td>{vendedor.telefone}</td>
                    <td>{formatarCpf(vendedor.cpf)}</td>
                    <td>
                      {new Date(vendedor.criadoEm).toLocaleDateString("pt-BR")}
                    </td>
                    <td>
                      <Botao
                        variante="perigo"
                        onClick={() => handleRemover(vendedor)}
                      >
                        Remover
                      </Botao>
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

export default ListarVendedores;
