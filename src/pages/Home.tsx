import { CabecalhoPagina } from "../design/index.ts";

function Home() {
  return (
    <main className="pagina-inicio">
      <CabecalhoPagina
        titulo="Olá!"
        descricao="Seja bem-vindo(a) ao sistema de gestão de pedidos da nexus!"
      />
    </main>
  );
}

export default Home;
