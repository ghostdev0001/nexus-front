# Nexus Front

Front-end do Nexus, sistema de gestão de pedidos feito com React 19, TypeScript, Vite e React Router.

O sistema tem cadastro e listagem de **clientes**, **materiais** e **pedidos**, além de **solicitações de desconto** nos pedidos.

O sistema tem **um único usuário: o gerente**, que faz todo o processo. Não há login, perfis, permissões nem cadastro de usuários.

## Como rodar

```bash
npm install
npm run dev       # servidor de desenvolvimento
npm run build     # checagem de tipos + build de produção
npm run lint      # ESLint
npm run preview   # serve o build localmente
```

> Ainda não há backend: os dados ficam no `localStorage` do navegador (veja [Services](#services)). Limpar os dados do site apaga os cadastros. Para ligar o front a uma API, siga [Conectando a uma API REST](#conectando-a-uma-api-rest).

## Estrutura de pastas

```
src/
├── components/   # componentes de layout e blocos reaproveitados
│                 #   Header, DetalhesPedido
├── design/       # tokens de cor/fonte e componentes visuais (Botao, BotaoLink, CabecalhoPagina)
├── pages/        # telas, agrupadas por entidade
│   ├── Home.tsx
│   ├── cliente/
│   ├── material/
│   ├── pedido/
│   └── desconto/
├── routes/       # mapeamento de URLs para páginas
├── services/     # leitura e gravação dos dados
├── types/        # formato dos dados (tipos TypeScript)
└── utils/        # funções puras: formatação, telefone, regras de desconto
```

As camadas têm responsabilidades separadas:

```
pages  ──chama──▶  services  ──usa──▶  types
(tela)             (dados)             (formato)
   │
   └──usa──▶  utils (formatação e regras)
```

Na inicialização ([`main.tsx`](src/main.tsx)), o app atualiza os dados salvos (`atualizarDadosSalvos()`), importa os CSS de design e envolve tudo em `BrowserRouter`. O [`App.tsx`](src/App.tsx) só renderiza o `Header` e as rotas.

### Types

[`src/types/`](src/types/) define o **formato** dos dados da aplicação. Esses arquivos não geram código no navegador: o TypeScript usa os tipos só na compilação, para validar o uso dos dados e oferecer autocompletar no editor.

Cada entidade tem dois tipos:

```ts
export interface Material {
  id: string;
  nome: string;
  valor: number;
  quantidade: number;
  criadoEm: string;
}

export type NovoMaterial = Omit<Material, "id" | "criadoEm">;
```

- `Material` é o registro completo, do jeito que fica armazenado.
- `NovoMaterial` são os dados que o formulário envia. Não tem `id` nem `criadoEm` porque esses campos são gerados pelo service.

Quando um campo só aceita valores fixos, use um *union type*:

```ts
export type TipoCliente = "vip" | "basico";
```

| Arquivo | Tipos |
| --- | --- |
| `Cliente.ts` | `Cliente`, `NovoCliente`, `TipoCliente` |
| `Material.ts` | `Material`, `NovoMaterial` |
| `Pedido.ts` | `Pedido`, `NovoPedido`, `ItemPedido`, `EstadoPedido`, `FormaPagamento` |
| `Desconto.ts` | `SolicitacaoDesconto`, `NovaSolicitacaoDesconto`, `EstadoDesconto` |

Ter os tipos em um lugar só garante que, ao adicionar ou mudar um campo, o compilador aponte todos os pontos do código que precisam de ajuste.

### Services

[`src/services/`](src/services/) concentra o acesso aos dados. As páginas chamam essas funções e não sabem onde nem como os dados são guardados.

Hoje cada service grava no `localStorage`, usando uma chave por entidade. Todos seguem o mesmo padrão básico:

| Função | O que faz |
| --- | --- |
| `listarX()` | Lê a lista do storage. Retorna `[]` se estiver vazia ou corrompida. |
| `salvarX(dados: NovoX)` | Gera `id` (`crypto.randomUUID()`) e `criadoEm` (data ISO), adiciona o item e retorna o registro completo. |
| `removerX(id)` | Remove o item com o `id` informado. |
| `gravar(lista)` | Função interna (não exportada) que serializa e salva a lista. |

Funções extras de cada service:

| Service | Chave | Além do padrão |
| --- | --- | --- |
| `clienteStorage.ts` | `nexus:clientes` | `buscarCliente(id)`, `atualizarCliente(id, dados)` |
| `materialStorage.ts` | `nexus:materiais` | `buscarMaterial(id)`, `atualizarMaterial(id, dados)` |
| `pedidoStorage.ts` | `nexus:pedidos` | `buscarPedido(id)`, `alterarEstadoPedido(id, estado)`, `aplicarDescontoPedido(id, percentual)`. `salvarPedido` também define `dataEmissao`. |
| `descontoStorage.ts` | `nexus:descontos` | `pedidoAceitaDesconto(pedidoId)`, `temSolicitacaoAtiva(pedidoId)`, `alterarEstadoDesconto(id, estado)`. Não tem `remover`. |
| `versaoDados.ts` | `nexus:versao-dados` | `atualizarDadosSalvos()` (veja abaixo). |

O service de desconto valida as regras de negócio e lança `Error` com a mensagem para o usuário quando a operação não é permitida; a tela mostra essa mensagem.

**Por que essa camada existe:** quando houver uma API, basta reescrever os services (por exemplo, trocar o `localStorage` por `fetch`), sem mexer nas telas. A única mudança nas páginas será tratar o retorno assíncrono (`async`/`await`). Regras como a geração de `id` e da data também ficam em um único ponto. O passo a passo está em [Conectando a uma API REST](#conectando-a-uma-api-rest).

#### Versão dos dados

Quando o formato dos dados muda, [`versaoDados.ts`](src/services/versaoDados.ts) atualiza os dados salvos uma única vez ao abrir o app. A versão atual é a **3**:

- **v2:** separação Cliente × Vendedor e desconto no pedido. Dados anteriores são incompatíveis, então clientes, vendedores, pedidos e descontos são **apagados**.
- **v3:** o pedido passa a guardar `tipoCliente`. Dados da v2 são **convertidos**: o campo é preenchido com a categoria atual do cliente (ou `basico`, se o cliente não existir mais).

Para mudar o formato de novo: aumente `VERSAO_ATUAL` e adicione uma migração (se der para converter) ou a lista de chaves a apagar (se não der).

### Utils

[`src/utils/`](src/utils/) reúne funções puras, sem estado e sem acesso ao storage:

| Arquivo | O que tem |
| --- | --- |
| `formatar.ts` | `moeda(valor)` (R$), `data(valor)` (aceita ISO com hora ou `AAAA-MM-DD`), `cnpj(valor)` e os nomes de exibição `NOME_ESTADO_PEDIDO`, `NOME_PAGAMENTO` e `NOME_ESTADO_DESCONTO`. Valores vazios viram `—`. |
| `telefone.ts` | `mascararTelefone(texto)` (máscara durante a digitação), `telefoneValido(telefone)` e `MENSAGEM_TELEFONE_INVALIDO`. Aceita fixo `(00) 0000-0000` e celular `(00) 90000-0000`. |
| `desconto.ts` | Regras de desconto: `descontoPadrao(tipo)`, `PERCENTUAIS_POR_TIPO`, `percentuaisDisponiveis(tipo, atual)` e `aplicarDesconto(valor, percentual)` (arredonda para centavos). |

### Design

[`src/design/`](src/design/) concentra a identidade visual: cores, fontes e os componentes básicos de interface.

| Arquivo | O que tem |
| --- | --- |
| `tokens.css` | Variáveis de cor, fonte, raio e sombra (`--cor-primaria`, `--fonte-base`...). É o único lugar com valores de cor. |
| `componentes.css` | Estilos dos componentes da pasta. |
| `Botao.tsx` | Botão com `variante` `"principal"` (padrão), `"secundario"`, `"perigo"` ou `"sucesso"`. Usa `type="button"` por padrão. |
| `BotaoLink.tsx` | `Link` do React Router com a aparência do `Botao`. |
| `CabecalhoPagina.tsx` | Título da tela (`titulo`), descrição curta opcional (`descricao`) e ação principal opcional (`acao`). |
| `index.ts` | Reexporta tudo o que a pasta oferece. |

**Regras de importação e exportação:**

- Cada componente tem **um arquivo** e usa `export default`. Os tipos das props são exportados com nome (`export interface BotaoProps`).
- O `index.ts` reexporta cada componente com nome: `export { default as Botao } from "./Botao.tsx";`.
- As telas importam **sempre pelo `index.ts`**, nunca direto do arquivo do componente:

```ts
import { Botao, CabecalhoPagina } from "../../design/index.ts"; // certo
import Botao from "../../design/Botao.tsx";                     // evitar
```

- Os CSS da pasta são importados uma única vez, no `main.tsx`, antes do `index.css`.
- No `index.css`, use as variáveis (`var(--cor-borda)`) em vez de escrever cores em hexadecimal.

Para criar um componente novo: crie o arquivo na pasta, adicione os estilos em `componentes.css` e inclua a reexportação no `index.ts`.

### Components

[`src/components/`](src/components/) tem os componentes de layout e blocos usados pelas telas:

| Componente | O que faz |
| --- | --- |
| `Header` | Logo, texto "Área do gerente" e menu principal. |
| `DetalhesPedido` | Dados do pedido (emissão, vencimento, pagamento e, opcionalmente, cliente) e tabela de materiais com subtotal, desconto e total. |

### Pages e rotas

[`src/pages/`](src/pages/) contém as telas, e [`src/routes/AppRoutes.tsx`](src/routes/AppRoutes.tsx) associa cada URL a uma tela. Qualquer URL desconhecida volta para `/`.

| Rota | Página |
| --- | --- |
| `/` | `Home` |
| `/clientes` | `ListarCliente` |
| `/clientes/novo` | `CadastroCliente` |
| `/clientes/:id/editar` | `EditarCliente` |
| `/materiais` | `ListarMaterial` |
| `/materiais/novo` | `CadastroMaterial` |
| `/materiais/:id/editar` | `EditarMaterial` |
| `/pedidos` | `ListarPedido` |
| `/pedidos/novo` | `CadastroPedido` |
| `/pedidos/:id` | `DetalhePedido` |
| `/descontos` | `ListarDesconto` |
| `/descontos/novo` | `CadastroDesconto` |

### Menu

O menu do [`Header`](src/components/Header.tsx) é montado a partir do array `menus`. Cada menu tem um ou mais **grupos** (com título opcional), e cada grupo tem seus links:

```ts
{ to: "/descontos/novo", texto: "Solicitar desconto" }
```

O menu **Pedidos** tem um segundo grupo, **Descontos**. O submenu aberto fecha ao clicar fora, ao apertar `Esc` ou ao escolher um link.

## Clientes

O cliente é quem compra. Ele **não tem perfil nem tela própria** no sistema: é só um cadastro, feito pelo gerente, usado para escolher o comprador ao criar um pedido.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `nome`, `email` | `string` | Obrigatórios. |
| `telefone` | `string` | Obrigatório. Máscara automática e validação de fixo ou celular. |
| `cnpj` | `number` | Guardado só com os dígitos (até 14). Formatado como `00.000.000/0000-00`. |
| `tipo` | `"vip" \| "basico"` | Escolhido livremente no cadastro (padrão: básico). VIP tem 5% de desconto automático nos pedidos. |
| `limiteCredito` | `number` | Definido livremente no cadastro. Limita pedidos pagos com `LIMITE`. |

- **Listagem:** busca por nome **ou e-mail** (ignora acentos e maiúsculas); mostra nome, CNPJ, telefone, e-mail, tipo (etiqueta), limite de crédito e data de cadastro.
- **Edição:** o botão **Editar** abre `/clientes/:id/editar` com todos os campos, inclusive a categoria. Mudar a categoria não altera pedidos já feitos (veja [Descontos](#descontos)).
- O botão **Remover** apaga o cliente na hora, sem confirmação. Os pedidos dele continuam existindo, porque guardam uma cópia do nome.

## Materiais

Catálogo de materiais com preço e estoque.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `nome` | `string` | Obrigatório. |
| `valor` | `number` | Preço unitário em R$. Maior ou igual a zero. |
| `quantidade` | `number` | Estoque. Inteiro maior ou igual a zero. |

- **Listagem:** busca pelo nome; mostra nome, valor, quantidade e data de cadastro.
- **Edição:** `/materiais/:id/editar`. Alterar um material **não muda** pedidos já feitos, que guardam uma cópia do nome e do valor.
- O botão **Remover** apaga o material na hora, sem confirmação.
- A quantidade em estoque é só informativa: o pedido não confere nem baixa o estoque.

## Pedidos

Um pedido liga um **cliente** a um ou mais **materiais**. Por isso, a tela de cadastro só abre o formulário se já existir pelo menos um cliente e um material cadastrados; caso contrário, mostra um aviso com link para o cadastro que falta.

### Campos

| Campo | Tipo | Observação |
| --- | --- | --- |
| `clienteId` / `nomeCliente` | `string` | Cliente escolhido no select (lista os clientes já cadastrados). |
| `tipoCliente` | `"vip" \| "basico"` | Categoria do cliente no momento do pedido. |
| `itens` | `ItemPedido[]` | Materiais do pedido (veja abaixo). |
| `valorBruto` | `number` | Soma de `valorUnitario × quantidade` de todos os itens. |
| `percentualDesconto` | `number` | Desconto vigente: 5 para cliente VIP, 0 para básico; substituído por uma solicitação aprovada. |
| `valorTotal` | `number` | Valor final, já com o desconto. |
| `dataEmissao` | `string` (ISO, data e hora) | Não aparece no formulário: é definida pelo service no momento em que o pedido é salvo. |
| `dataVencimento` | `string` (`"AAAA-MM-DD"`) | Obrigatória. |
| `estadoPedido` | `"APROVADO" \| "PENDENTE" \| "CANCELADO"` | Todo pedido novo nasce `PENDENTE`. |
| `formaPagamento` | `"LIMITE" \| "DINHEIRO" \| "PIX"` | Padrão: `PIX`. |

Cada item (`ItemPedido`) guarda `materialId`, `nomeMaterial`, `valorUnitario` e `quantidade`. O nome e o valor do material são **copiados** para o pedido no momento do cadastro: se o material for alterado ou removido depois, o pedido continua mostrando os dados da época da venda.

### Regras do cadastro

- O cliente é obrigatório.
- O pedido precisa ter **pelo menos um item**.
- A quantidade de cada item deve ser um número inteiro maior que zero.
- Adicionar um material que já está no pedido **soma a quantidade** na linha existente, em vez de criar uma linha duplicada.
- A data de vencimento é obrigatória e **não pode ser anterior a hoje**. A data de emissão é automática.
- Cliente **VIP** já entra com **5% de desconto**, sem precisar de aprovação.
- Com forma de pagamento **`LIMITE`**, o valor final (com desconto) não pode ultrapassar o `limiteCredito` do cliente.

Depois de salvar ou cancelar, a tela volta para a listagem (`/pedidos`).

### Listagem

- Busca pelo nome do cliente (ignora acentos e maiúsculas) e filtro por estado.
- A coluna **Itens** mostra só o primeiro material e um contador `+N` com os demais; clicar no item expande a lista completa com as quantidades.
- O estado aparece como etiqueta colorida: verde para aprovado, amarelo para pendente e vermelho para cancelado.
- **Ver detalhes** abre `/pedidos/:id`.
- O botão **Remover** apaga o pedido na hora, sem confirmação.

### Detalhe do pedido

A tela `/pedidos/:id` mostra o estado em destaque, os dados do pedido e a tabela de materiais (via `DetalhesPedido`), com subtotal e linha de desconto quando houver.

- **Alterar estado:** escolhe o novo estado e salva com **Salvar estado**.
- **Solicitar desconto:** atalho para `/descontos/novo?pedido=<id>`, já com o pedido selecionado. Só aparece se o pedido aceitar desconto (pendente, sem solicitação ativa e abaixo do máximo da categoria).

## Descontos

Regras (centralizadas em [`src/utils/desconto.ts`](src/utils/desconto.ts) e [`src/services/descontoStorage.ts`](src/services/descontoStorage.ts)):

| Cliente | Desconto automático | Pode solicitar |
| --- | --- | --- |
| Básico | 0% | 5% ou 10% |
| VIP | 5% | 10% ou 15% |

- A solicitação fica **pendente** até ser aprovada ou cancelada na listagem. Ao aprovar, o percentual **substitui** o desconto do pedido (VIP com 15% aprovado fica com 15%, não 20%) e o valor final é recalculado.
- Desconto só vale para pedidos **pendentes**. Pedido aprovado ou cancelado não aparece para solicitação, e se o pedido sair de "pendente" antes da aprovação do desconto, a aprovação é recusada (a solicitação deve ser cancelada).
- Cada pedido aceita **uma solicitação ativa** (pendente ou aprovada) por vez. Se for cancelada, pode-se pedir de novo.
- Só aparecem os percentuais **maiores** que o desconto atual do pedido. Pedidos que já estão no desconto máximo da categoria não aparecem para solicitação.
- O pedido guarda a categoria do cliente no momento da venda (`tipoCliente`): mudar a categoria do cliente depois não altera pedidos já feitos.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `pedidoId` / `nomeCliente` | `string` | Pedido escolhido e cópia do nome do cliente. |
| `valorPedido` | `number` | Valor bruto do pedido (sem desconto). |
| `percentual` | `5 \| 10 \| 15` | Percentual solicitado. |
| `motivo` | `string` | Opcional. |
| `estado` | `"PENDENTE" \| "APROVADA" \| "CANCELADA"` | Toda solicitação nasce `PENDENTE`. |

### Telas

- **Nova solicitação** (`/descontos/novo`): escolhe o pedido, o percentual e o motivo; mostra o valor do pedido, o desconto atual e o valor final se aprovado. Aceita `?pedido=<id>` para já vir com o pedido selecionado.
- **Listagem** (`/descontos`): filtro por estado (abre em **Pendentes**); mostra cliente, valor do pedido, desconto, valor final, motivo, data e estado. As solicitações pendentes têm os botões **Aprovar** e **Cancelar**, que pedem confirmação antes de agir.

## Conectando a uma API REST

Este guia mostra como trocar o `localStorage` por um backend acessado via HTTP/JSON. A troca acontece em **três pontos**:

```
pages  ──chama──▶  services  ──usa──▶  api.ts  ──HTTP──▶  backend
(tela)             (um por entidade)   (fetch central)
```

1. **`src/services/api.ts`** (novo): única função que faz `fetch`, monta a URL, envia JSON e trata erros.
2. **Services** (novos arquivos `*Api.ts`): mesmas funções de hoje (`listarClientes`, `salvarCliente`...), mas `async` e chamando a API.
3. **Páginas**: passam a esperar o retorno (`await`), com estados de *carregando* e *erro*.

Os `types/`, `utils/`, `design/` e `components/` não mudam.

> Faça a migração **uma entidade por vez**, na ordem Cliente → Material → Pedido → Desconto (pedido depende de cliente e material; desconto depende de pedido). Cada etapa deve compilar (`npm run build`) e funcionar antes da próxima.

### Passo 1 — Combinar o contrato com o backend

O backend precisa oferecer os endpoints abaixo, recebendo e devolvendo JSON no mesmo formato dos tipos em [`src/types/`](src/types/). O prefixo `/api` é uma sugestão.

**Clientes e materiais** (`{recurso}` = `clientes` ou `materiais`):

| Função no front | Método e rota | Corpo enviado | Resposta |
| --- | --- | --- | --- |
| `listarX()` | `GET /api/{recurso}` | — | `200` com `X[]` |
| `buscarX(id)` | `GET /api/{recurso}/{id}` | — | `200` com `X` ou `404` |
| `salvarX(dados)` | `POST /api/{recurso}` | `NovoX` | `201` com `X` completo |
| `atualizarX(id, dados)` | `PUT /api/{recurso}/{id}` | `NovoX` | `200` com `X` |
| `removerX(id)` | `DELETE /api/{recurso}/{id}` | — | `204` |

**Pedidos:**

| Função no front | Método e rota | Corpo enviado | Resposta |
| --- | --- | --- | --- |
| `listarPedidos()` | `GET /api/pedidos` | — | `200` com `Pedido[]` |
| `buscarPedido(id)` | `GET /api/pedidos/{id}` | — | `200` com `Pedido` ou `404` |
| `salvarPedido(dados)` | `POST /api/pedidos` | `NovoPedido` | `201` com `Pedido` |
| `removerPedido(id)` | `DELETE /api/pedidos/{id}` | — | `204` |
| `alterarEstadoPedido(id, estado)` | `PATCH /api/pedidos/{id}/estado` | `{ "estadoPedido": "APROVADO" }` | `200` com `Pedido` |

**Descontos:**

| Função no front | Método e rota | Corpo enviado | Resposta |
| --- | --- | --- | --- |
| `listarDescontos()` | `GET /api/descontos` | — | `200` com `SolicitacaoDesconto[]` |
| `salvarDesconto(dados)` | `POST /api/descontos` | `NovaSolicitacaoDesconto` | `201` com `SolicitacaoDesconto` |
| `alterarEstadoDesconto(id, estado)` | `PATCH /api/descontos/{id}/estado` | `{ "estado": "APROVADA" }` | `200` com `SolicitacaoDesconto` |

**Responsabilidades que passam para o backend:**

- Gerar `id`, `criadoEm` e, no pedido, `dataEmissao`. O front **não envia** esses campos (por isso existem os tipos `NovoX`).
- Validar as regras de negócio que hoje estão em [`descontoStorage.ts`](src/services/descontoStorage.ts): só pedido `PENDENTE` aceita desconto, uma solicitação ativa por pedido e, ao aprovar, aplicar o percentual no pedido (`percentualDesconto` e `valorTotal`). O front pode continuar fazendo as mesmas checagens para dar retorno rápido na tela, mas **quem decide é o backend**.
- Validar o limite de crédito, a data de vencimento e os demais campos obrigatórios.

**Formato dos erros:** quando recusar uma operação, o backend deve responder `4xx` com uma mensagem legível, por exemplo:

```json
{ "mensagem": "Este pedido já tem uma solicitação de desconto pendente ou aprovada." }
```

O `api.ts` (passo 3) lê esse campo e a tela mostra o texto, igual acontece hoje com os `Error` do service de desconto.

**Datas e números:** datas trafegam como texto ISO (`"2026-11-18T14:30:00.000Z"`); `dataVencimento` continua `"AAAA-MM-DD"`. `cnpj`, `valor`, `limiteCredito` etc. são números JSON.

### Passo 2 — Configurar a URL da API

Copie o [`.env.example`](.env.example) para **`.env.local`** na raiz (já ignorado pelo Git pela regra `*.local`) e ajuste:

```bash
VITE_API_URL=/api                          # prefixo usado pelo front
API_PROXY_TARGET=http://localhost:8080     # endereço do backend (proxy do npm run dev)
```

O tipo de `VITE_API_URL` está declarado em [`src/vite-env.d.ts`](src/vite-env.d.ts).

Só variáveis com prefixo `VITE_` ficam visíveis no front, via `import.meta.env.VITE_API_URL`. Não coloque segredos nelas: tudo vai para o código entregue ao navegador.

**Evitando erro de CORS no desenvolvimento:** o front roda em `http://localhost:5173` e o backend em outra porta, o que faz o navegador bloquear as chamadas. Por isso o [`vite.config.ts`](vite.config.ts) tem um proxy que repassa `/api` para o `API_PROXY_TARGET`:

```ts
const env = loadEnv(mode, process.cwd(), "");

server: {
  proxy: {
    "/api": env.API_PROXY_TARGET || "http://localhost:8080",
  },
},
```

Assim o front chama `/api/clientes` e o Vite repassa para `http://localhost:8080/api/clientes`. Se o backend não usar o prefixo `/api`, adicione `rewrite: (caminho) => caminho.replace(/^\/api/, "")` no proxy.

**Em produção:** o proxy do Vite não existe depois do `npm run build`. Escolha uma das opções:

- servir front e backend no **mesmo domínio** (ex.: Nginx entrega o `dist/` e repassa `/api` para o backend), mantendo `VITE_API_URL=/api`; ou
- usar a URL completa (`VITE_API_URL=https://api.exemplo.com.br`) em um `.env.production` e **liberar CORS no backend** para o domínio do front.

A variável é lida no momento do build: mudar o `.env` exige rodar `npm run build` de novo.

### Passo 3 — Criar o cliente HTTP (`src/services/api.ts`)

Todas as chamadas passam por esta função. Ela usa o `fetch` nativo (não é preciso instalar nada):

```ts
const BASE_URL = import.meta.env.VITE_API_URL ?? "/api";

/** Erro de uma resposta HTTP com status 4xx ou 5xx. A mensagem já vem pronta para a tela. */
export class ErroApi extends Error {
  status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

async function lerMensagemDeErro(resposta: Response): Promise<string> {
  try {
    const corpo = await resposta.json();
    if (corpo?.mensagem) return corpo.mensagem;
  } catch {
    // Corpo vazio ou não é JSON: usa a mensagem genérica abaixo.
  }
  return `Erro ${resposta.status} ao falar com o servidor.`;
}

export async function api<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`${BASE_URL}${caminho}`, {
      ...opcoes,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...opcoes.headers,
      },
    });
  } catch {
    throw new ErroApi(0, "Não foi possível conectar ao servidor. Verifique sua conexão.");
  }

  if (!resposta.ok) {
    throw new ErroApi(resposta.status, await lerMensagemDeErro(resposta));
  }

  // 204 No Content (ex.: DELETE) não tem corpo.
  if (resposta.status === 204) return undefined as T;
  return (await resposta.json()) as T;
}

/** Atalho para enviar um objeto como JSON. */
export const json = (dados: unknown) => JSON.stringify(dados);
```

Pontos importantes:

- O `fetch` **não** lança erro em respostas `404` ou `500`; por isso conferimos `resposta.ok` e lançamos `ErroApi`.
- Falha de rede (servidor fora do ar, CORS bloqueado) cai no `catch` e vira `ErroApi` com status `0`.
- Como `ErroApi` herda de `Error`, as telas continuam usando `e.message` como fazem hoje.

### Passo 4 — Reescrever os services

Crie um arquivo novo por entidade (ex.: `clienteApi.ts`) com **os mesmos nomes de função** do `*Storage.ts`. Manter os nomes faz com que, nas páginas, a mudança seja só no `import` e no `await`.

**`src/services/clienteApi.ts`:**

```ts
import type { Cliente, NovoCliente } from "../types/Cliente.ts";
import { api, ErroApi, json } from "./api.ts";

export function listarClientes(): Promise<Cliente[]> {
  return api<Cliente[]>("/clientes");
}

/** Retorna undefined quando o cliente não existe (404), como a versão com localStorage. */
export async function buscarCliente(id: string): Promise<Cliente | undefined> {
  try {
    return await api<Cliente>(`/clientes/${id}`);
  } catch (e) {
    if (e instanceof ErroApi && e.status === 404) return undefined;
    throw e;
  }
}

export function salvarCliente(dados: NovoCliente): Promise<Cliente> {
  return api<Cliente>("/clientes", { method: "POST", body: json(dados) });
}

export function atualizarCliente(id: string, dados: NovoCliente): Promise<Cliente> {
  return api<Cliente>(`/clientes/${id}`, { method: "PUT", body: json(dados) });
}

export function removerCliente(id: string): Promise<void> {
  return api<void>(`/clientes/${id}`, { method: "DELETE" });
}
```

`materialApi.ts` segue exatamente o mesmo modelo, trocando `/clientes` por `/materiais`.

**`src/services/pedidoApi.ts`** — além do CRUD, a troca de estado:

```ts
export function alterarEstadoPedido(id: string, estadoPedido: EstadoPedido): Promise<Pedido> {
  return api<Pedido>(`/pedidos/${id}/estado`, { method: "PATCH", body: json({ estadoPedido }) });
}
```

`aplicarDescontoPedido` **deixa de existir no front**: o backend aplica o desconto quando a solicitação é aprovada.

**`src/services/descontoApi.ts`** — as validações passam para o backend; o front só repassa:

```ts
export function listarDescontos(): Promise<SolicitacaoDesconto[]> {
  return api<SolicitacaoDesconto[]>("/descontos");
}

export function salvarDesconto(dados: NovaSolicitacaoDesconto): Promise<SolicitacaoDesconto> {
  return api<SolicitacaoDesconto>("/descontos", { method: "POST", body: json(dados) });
}

export function alterarEstadoDesconto(id: string, estado: EstadoDesconto): Promise<SolicitacaoDesconto> {
  return api<SolicitacaoDesconto>(`/descontos/${id}/estado`, { method: "PATCH", body: json({ estado }) });
}

/** Função pura: recebe a lista já carregada, sem chamar a API. */
export function temSolicitacaoAtiva(pedidoId: string, descontos: SolicitacaoDesconto[]): boolean {
  return descontos.some((d) => d.pedidoId === pedidoId && d.estado !== "CANCELADA");
}
```

Como `temSolicitacaoAtiva` passa a exigir a lista, a página que a usa (por exemplo, `DetalhePedido`) precisa carregar os descontos com `listarDescontos()` antes.

### Passo 5 — Adaptar as páginas

Troque o `import` do `*Storage.ts` pelo `*Api.ts` correspondente. A partir daí o TypeScript aponta todos os lugares que ainda tratam o retorno como síncrono (por exemplo, um `Promise<Cliente[]>` sendo usado como `Cliente[]`). Rode `npm run build` para ver a lista.

| Página | Usa |
| --- | --- |
| `ListarCliente`, `CadastroCliente`, `EditarCliente` | `clienteApi` |
| `ListarMaterial`, `CadastroMaterial`, `EditarMaterial` | `materialApi` |
| `ListarPedido`, `CadastroPedido`, `DetalhePedido` | `pedidoApi` (+ `clienteApi`, `materialApi`, `descontoApi`) |
| `ListarDesconto`, `CadastroDesconto` | `descontoApi` (+ `pedidoApi`) |

#### Listagens: carregar com `useEffect`

Antes (síncrono):

```tsx
const [clientes, setClientes] = useState<Cliente[]>(listarClientes);
```

Depois:

```tsx
import { useEffect, useState } from "react";
import { listarClientes, removerCliente } from "../../services/clienteApi.ts";

const [clientes, setClientes] = useState<Cliente[]>([]);
const [carregando, setCarregando] = useState(true);
const [erro, setErro] = useState("");

useEffect(() => {
  listarClientes()
    .then(setClientes)
    .catch((e: Error) => setErro(e.message))
    .finally(() => setCarregando(false));
}, []);
```

E no JSX, antes da tabela:

```tsx
{carregando && <p className="lista-vazia">Carregando...</p>}
{erro && <p className="mensagem-erro">{erro}</p>}
```

Ajuste a mensagem de lista vazia para só aparecer quando `!carregando && !erro`.

#### Ações: `async`/`await` com `try/catch`

```tsx
async function handleRemover(cliente: Cliente) {
  try {
    await removerCliente(cliente.id);
    setClientes((atual) => atual.filter((c) => c.id !== cliente.id));
  } catch (e) {
    setErro((e as Error).message);
  }
}
```

Atualize a lista local depois do sucesso, em vez de chamar `listarClientes()` de novo. Isso evita uma requisição a mais.

#### Formulários: esperar salvar antes de navegar

```tsx
const [salvando, setSalvando] = useState(false);

async function handleSubmit() {
  // ...validações de tela continuam iguais...
  setSalvando(true);
  try {
    await salvarCliente({ ...form, nome: form.nome.trim(), email: form.email.trim(), cnpj: Number(cnpj) });
    navigate("/clientes");
  } catch (e) {
    setErro((e as Error).message);
  } finally {
    setSalvando(false);
  }
}
```

Desabilite o botão enquanto salva, para evitar cadastro duplicado com duplo clique:

```tsx
<Botao type="submit" disabled={salvando}>
  {salvando ? "Salvando..." : "Salvar cliente"}
</Botao>
```

#### Telas de edição e detalhe: carregar pelo `id` da URL

Em `EditarCliente`, `EditarMaterial` e `DetalhePedido`, o registro deixa de vir no `useState(() => buscarX(id))`:

```tsx
const { id = "" } = useParams();
const [pedido, setPedido] = useState<Pedido>();
const [carregando, setCarregando] = useState(true);

useEffect(() => {
  buscarPedido(id)
    .then(setPedido)
    .catch((e: Error) => setMensagem(e.message))
    .finally(() => setCarregando(false));
}, [id]);

if (carregando) return <main className="pagina-lista"><p>Carregando...</p></main>;
if (!pedido) { /* mensagem "Pedido não encontrado" que já existe */ }
```

Depois de uma ação, use o registro que a API devolveu:

```tsx
async function handleSalvarEstado() {
  try {
    setPedido(await alterarEstadoPedido(id, estado));
    setMensagem("Estado do pedido atualizado.");
  } catch (e) {
    setMensagem((e as Error).message);
  }
}
```

#### Telas que dependem de várias listas

`CadastroPedido` precisa de clientes e materiais; `CadastroDesconto`, de pedidos e descontos. Carregue em paralelo com `Promise.all`:

```tsx
useEffect(() => {
  Promise.all([listarClientes(), listarMateriais()])
    .then(([clientes, materiais]) => {
      setClientes(clientes);
      setMateriais(materiais);
    })
    .catch((e: Error) => setErro(e.message))
    .finally(() => setCarregando(false));
}, []);
```

O aviso "cadastre um cliente/material primeiro" só deve aparecer depois que o carregamento terminar.

### Passo 6 — Limpeza

Quando **todas** as entidades estiverem usando a API:

1. Apague os arquivos `clienteStorage.ts`, `materialStorage.ts`, `pedidoStorage.ts`, `descontoStorage.ts` e `versaoDados.ts`.
2. Remova a chamada `atualizarDadosSalvos()` do [`main.tsx`](src/main.tsx). Daqui em diante, mudanças de formato dos dados são migradas **no banco do backend**, não no navegador.
3. Atualize este README: a nota em [Como rodar](#como-rodar), a seção [Services](#services) e o passo 2 de [Adicionando uma nova entidade](#adicionando-uma-nova-entidade) (criar `fornecedorApi.ts` em vez de `fornecedorStorage.ts`).
4. Se precisar levar os dados que já estão no navegador para o backend, faça uma exportação única: no console do navegador, `copy(localStorage.getItem("nexus:clientes"))` copia o JSON, que pode ser importado por um script no backend.

### Passo 7 (opcional) — Autenticação

Hoje o sistema não tem login. Se o backend passar a exigir um token (ex.: JWT), o único arquivo do front que muda é o `api.ts`:

```ts
const token = localStorage.getItem("nexus:token");

resposta = await fetch(`${BASE_URL}${caminho}`, {
  ...opcoes,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opcoes.headers,
  },
});

if (resposta.status === 401) {
  localStorage.removeItem("nexus:token");
  window.location.href = "/login";
}
```

Também será preciso criar a tela `/login`, que chama o endpoint de autenticação e salva o token.

### Checklist de verificação

Para cada entidade migrada:

- [ ] `npm run build` e `npm run lint` passam sem erros.
- [ ] Na aba **Network** do DevTools, as chamadas aparecem com o método e a rota esperados e status `2xx`.
- [ ] Listar, criar, editar e remover funcionam, e os dados continuam lá depois de recarregar a página (**F5**).
- [ ] Com o backend desligado, a tela mostra a mensagem de erro em vez de quebrar ou ficar em branco.
- [ ] Uma regra recusada pelo backend (ex.: segunda solicitação de desconto para o mesmo pedido) mostra a mensagem enviada pelo servidor.
- [ ] O botão de salvar fica desabilitado enquanto a requisição está em andamento.

### Problemas comuns

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| Erro de **CORS** no console | Front e backend em origens diferentes, sem proxy | Configure o proxy do Vite (passo 2) ou libere CORS no backend. |
| `404` em todas as rotas | Prefixo `/api` diferente entre front e backend | Confira `VITE_API_URL` e o `rewrite` do proxy. |
| `import.meta.env.VITE_API_URL` vem `undefined` | Variável sem prefixo `VITE_`, ou servidor não reiniciado | Use o prefixo e reinicie o `npm run dev` depois de mudar o `.env`. |
| Tela mostra a lista vazia por um instante e depois os dados | Mensagem de vazio aparecendo durante o carregamento | Só mostre "nenhum item" quando `!carregando`. |
| `Unexpected end of JSON input` | Backend respondeu `200` sem corpo | O backend deve responder `204` quando não há corpo (o `api.ts` já trata). |
| Funciona no `dev`, falha no build publicado | Proxy só existe no `npm run dev` | Veja "Em produção" no passo 2. |

## Adicionando uma nova entidade

Exemplo com `Fornecedor`:

1. **Tipo:** crie `src/types/Fornecedor.ts` com `interface Fornecedor` e `type NovoFornecedor = Omit<Fornecedor, "id" | "criadoEm">`.
2. **Service:** crie `src/services/fornecedorStorage.ts` com `listarFornecedores`, `salvarFornecedor` e `removerFornecedor`, usando a chave `nexus:fornecedores`.
3. **Páginas:** crie `src/pages/fornecedor/ListarFornecedor.tsx` e `CadastroFornecedor.tsx`, que chamam o service e usam os componentes de `design/`.
4. **Rotas:** registre `/fornecedores` e `/fornecedores/novo` em `AppRoutes.tsx`.
5. **Menu:** adicione o item no array `menus` do `Header.tsx`.
6. **Versão dos dados:** só é necessária se você mudar o formato de uma chave que já existe; uma chave nova não precisa de migração.
