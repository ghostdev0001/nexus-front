function CadastroCliente() {
  return (
    <main className="pagina-cadastro">
      <section className="cartao-cadastro">
        <div className="campos-cadastro">
          <label htmlFor="cliente-nome">Nome</label>
          <input
            id="cliente-nome"
            type="text"
            placeholder="Digite o nome do cliente"
          ></input>

          <label htmlFor="cliente-telefone">Telefone</label>
          <input
            id="cliente-telefone"
            type="tel"
            placeholder="(00) 00000-0000"
          />

          <label htmlFor="cliente-email">Email</label>
          <input
            id="cliente-email"
            type="email"
            placeholder="cliente@exemplo.com"
          ></input>

          <div className="campo">
            <label htmlFor="cliente-tipo">Tipo do cliente</label>

            <select id="cliente-tipo" defaultValue="basico">
              <option value="vip">VIP</option>
              <option value="basico">Básico</option>
            </select>
          </div>
        </div>

        <div className="acoes-cadastro">
          <button type="button" className="botao-secundario">
            Cancelar
          </button>

          <button type="button" className="botao-principal">
            Cadastrar cliente
          </button>
        </div>
      </section>
    </main>
  );
}

export default CadastroCliente;
