function CadastroMaterial() {
  return (
    <main className="pagina-cadastro">
      <section className="cartao-cadastro">
        <h1>Cadastrar material</h1>

        <div className="campos-cadastro">
          <div className="campo">
            <label htmlFor="material-nome">Nome</label>
            <input
              id="material-nome"
              type="text"
              placeholder="Digite o nome do material"
            />
          </div>

          <div className="campo">
            <label htmlFor="material-valor">Valor (R$)</label>
            <input
              id="material-valor"
              type="number"
              placeholder="0,00"
              step="0.01"
            />
          </div>

          <div className="campo">
            <label htmlFor="material-quantidade">Quantidade</label>
            <input
              id="material-quantidade"
              type="number"
              placeholder="0"
            />
          </div>

          <div className="campo">
            <span id="foto-label">Foto do material</span>

            <div
              className="quadro-foto"
              role="img"
              aria-labelledby="foto-label"
            >
              <span>Espaço para foto</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CadastroMaterial;