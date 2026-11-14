import type { ReactNode } from "react";

export interface CabecalhoPaginaProps {
  titulo: string;
  descricao?: string;
  acao?: ReactNode;
}

function CabecalhoPagina({ titulo, descricao, acao }: CabecalhoPaginaProps) {
  return (
    <div className="cabecalho-pagina">
      <div>
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {acao}
    </div>
  );
}

export default CabecalhoPagina;
