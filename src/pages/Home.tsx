import { CabecalhoPagina } from "../design/index.ts";

function Home() {
  return (
    <main className="pagina-inicio">
      <CabecalhoPagina
        titulo="Olá!"
        descricao="Seja bem-vindo(a) ao sistema de gestão de materiais de escritório da nexus!"
      />
    </main>
  );
}

export default Home;
