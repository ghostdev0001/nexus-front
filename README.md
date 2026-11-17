# Nexus Front

Front-end do Nexus, sistema de gestão de pedidos feito com React 19, TypeScript, Vite e React Router.

O sistema tem cadastro e listagem de **clientes**, **materiais**, **pedidos**, **vendedores** e **gerentes**, além de **solicitações de desconto** nos pedidos. Um seletor no topo alterna entre as visões de **vendedor** e **gerente**, que têm permissões diferentes.

## Como rodar

```bash
npm install
npm run dev       # servidor de desenvolvimento
npm run build     # checagem de tipos + build de produção
npm run lint      # ESLint
npm run preview   # serve o build localmente
```

> Ainda não há backend: os dados ficam no `localStorage` do navegador (veja [Services](#services)). Limpar os dados do site apaga os cadastros.

## Estrutura de pastas

```
src/
├── components/   # componentes de layout e blocos reaproveitados
│                 #   Header, AlternarPerfil, DetalhesPedido
├── design/       # tokens de cor/fonte e componentes visuais (Botao, BotaoLink, CabecalhoPagina)
├── pages/        # telas, agrupadas por entidade
│   ├── Home.tsx
│   ├── cliente/
│   ├── material/
│   ├── pedido/
│   ├── desconto/
│   ├── vendedor/
│   └── gerente/
├── perfil/       # perfil atual (vendedor/gerente) e mapa de permissões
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
   └──usa──▶  utils (formatação e regras)  ·  perfil (o que o usuário pode fazer)
```

Na inicialização ([`main.tsx`](src/main.tsx)), o app atualiza os dados salvos (`atualizarDadosSalvos()`), importa os CSS de design e envolve tudo em `BrowserRouter` e `PerfilProvider`. O [`App.tsx`](src/App.tsx) só renderiza o `Header` e as rotas.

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
| `Vendedor.ts` | `Vendedor`, `NovoVendedor` |
| `Gerente.ts` | `Gerente`, `NovoGerente` |
| `Perfil.ts` | `Perfil`, `Permissao` |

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
| `vendedorStorage.ts` | `nexus:vendedores` | — |
| `gerenteStorage.ts` | `nexus:gerentes` | — |
| `perfilStorage.ts` | `nexus:perfil` | Só `lerPerfil()` e `gravarPerfil(perfil)`. |
| `versaoDados.ts` | `nexus:versao-dados` | `atualizarDadosSalvos()` (veja abaixo). |

O service de desconto valida as regras de negócio e lança `Error` com a mensagem para o usuário quando a operação não é permitida; a tela mostra essa mensagem.

**Por que essa camada existe:** quando houver uma API, basta reescrever os services (por exemplo, trocar o `localStorage` por `fetch`), sem mexer nas telas. A única mudança nas páginas será tratar o retorno assíncrono (`async`/`await`). Regras como a geração de `id` e da data também ficam em um único ponto.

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
| `Header` | Logo, texto "Área do vendedor/gerente", seletor de perfil e menu principal. |
| `AlternarPerfil` | Toggle **Vendedor / Gerente** que troca o perfil atual. |
| `DetalhesPedido` | Dados do pedido (emissão, vencimento, pagamento e, opcionalmente, cliente) e tabela de materiais com subtotal, desconto e total. |

### Pages e rotas

[`src/pages/`](src/pages/) contém as telas, e [`src/routes/AppRoutes.tsx`](src/routes/AppRoutes.tsx) associa cada URL a uma tela. Toda rota, exceto a inicial, é protegida por `RotaPermitida` com a permissão indicada; qualquer URL desconhecida volta para `/`.

| Rota | Página | Permissão |
| --- | --- | --- |
| `/` | `Home` | — |
| `/clientes` | `ListarCliente` | `cliente:gerenciar` |
| `/clientes/novo` | `CadastroCliente` | `cliente:gerenciar` |
| `/clientes/:id/editar` | `EditarCliente` | `cliente:gerenciar` |
| `/materiais` | `ListarMaterial` | `material:listar` |
| `/materiais/novo` | `CadastroMaterial` | `material:gerenciar` |
| `/materiais/:id/editar` | `EditarMaterial` | `material:gerenciar` |
| `/pedidos` | `ListarPedido` | `pedido:listar` |
| `/pedidos/novo` | `CadastroPedido` | `pedido:cadastrar` |
| `/pedidos/:id` | `DetalhePedido` | `pedido:listar` |
| `/descontos` | `ListarDesconto` | `desconto:listar` |
| `/descontos/novo` | `CadastroDesconto` | `desconto:solicitar` |
| `/vendedores` | `ListarVendedores` | `vendedor:gerenciar` |
| `/vendedores/novo` | `CadastroVendedor` | `vendedor:gerenciar` |
| `/gerentes` | `ListarGerentes` | `gerente:gerenciar` |
| `/gerentes/novo` | `CadastroGerente` | `gerente:gerenciar` |

### Menu

O menu do [`Header`](src/components/Header.tsx) é montado a partir do array `menus`. Cada menu tem um ou mais **grupos** (com título opcional), e cada link informa a permissão necessária:

```ts
{ to: "/descontos/novo", texto: "Solicitar desconto", permissao: "desconto:solicitar" }
```

Links sem permissão são escondidos, e grupos ou menus que ficam vazios também somem. O menu **Pedidos** tem um segundo grupo, **Descontos**. O submenu aberto fecha ao clicar fora, ao apertar `Esc` ou ao escolher um link.

## Clientes

O cliente é quem compra. Ele **não tem perfil nem tela própria** no sistema: é só um cadastro, feito pelo **vendedor ou gerente**, usado para escolher o comprador ao criar um pedido.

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

Catálogo de materiais com preço e estoque. Todos os perfis veem a lista; só o gerente cadastra, edita e remove.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `nome` | `string` | Obrigatório. |
| `valor` | `number` | Preço unitário em R$. Maior ou igual a zero. |
| `quantidade` | `number` | Estoque. Inteiro maior ou igual a zero. |

- **Listagem:** busca pelo nome; mostra nome, valor, quantidade e data de cadastro. Para o vendedor, o botão **Novo material** e a coluna de ações não aparecem.
- **Edição:** `/materiais/:id/editar`. Alterar um material **não muda** pedidos já feitos, que guardam uma cópia do nome e do valor.
- O botão **Remover** apaga o material na hora, sem confirmação.
- A quantidade em estoque é só informativa: o pedido não confere nem baixa o estoque.

## Pedidos

Um pedido liga um **cliente** a um ou mais **materiais**. Por isso, a tela de cadastro só abre o formulário se já existir pelo menos um cliente e um material cadastrados; caso contrário, mostra um aviso com link para o cadastro que falta (o link só aparece se o perfil puder fazer esse cadastro).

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
- O botão **Remover** (só gerente) apaga o pedido na hora, sem confirmação.

### Detalhe do pedido

A tela `/pedidos/:id` mostra o estado em destaque, os dados do pedido e a tabela de materiais (via `DetalhesPedido`), com subtotal e linha de desconto quando houver.

- **Alterar estado** (só gerente): escolhe o novo estado e salva com **Salvar estado**.
- **Solicitar desconto:** atalho para `/descontos/novo?pedido=<id>`, já com o pedido selecionado. Só aparece se o pedido aceitar desconto (pendente, sem solicitação ativa e abaixo do máximo da categoria).

## Descontos

Regras (centralizadas em [`src/utils/desconto.ts`](src/utils/desconto.ts) e [`src/services/descontoStorage.ts`](src/services/descontoStorage.ts)):

| Cliente | Desconto automático | Pode solicitar |
| --- | --- | --- |
| Básico | 0% | 5% ou 10% |
| VIP | 5% | 10% ou 15% |

- A solicitação precisa da **aprovação do gerente**. Ao aprovar, o percentual **substitui** o desconto do pedido (VIP com 15% aprovado fica com 15%, não 20%) e o valor final é recalculado.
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
- **Listagem** (`/descontos`): filtro por estado (abre em **Pendentes**); mostra cliente, valor do pedido, desconto, valor final, motivo, data e estado. O gerente vê os botões **Aprovar** e **Cancelar** nas solicitações pendentes, que pedem confirmação antes de agir.

## Vendedores

Membros da equipe de vendas, cadastrados e listados **só pelo gerente**. Mesmo formato do gerente: nome, e-mail, telefone e CPF (veja abaixo). Os dados ficam na chave `nexus:vendedores`.

Por enquanto o vendedor cadastrado não está ligado ao perfil "Vendedor" do seletor nem aos pedidos: é só um cadastro.

## Gerentes

Cadastro simples, sem dependência de outras entidades. Os dados ficam na chave `nexus:gerentes`.

| Campo | Tipo | Observação |
| --- | --- | --- |
| `nome` | `string` | Obrigatório. |
| `email` | `string` | Obrigatório. |
| `telefone` | `string` | Obrigatório. Máscara automática e validação de fixo ou celular. |
| `cpf` | `number` | Obrigatório. Guardado só com os dígitos. |

Vale para gerentes e vendedores:

- No formulário, o CPF aceita só dígitos (até 11) e é formatado como `000.000.000-00` enquanto se digita.
- O CPF é salvo como `number`, então **zeros à esquerda se perdem** (`012...` vira `12...`). A listagem completa os zeros com `padStart(11, "0")` antes de formatar.
- A listagem tem busca pelo nome (ignora acentos e maiúsculas) e mostra nome, e-mail, telefone, CPF e data de cadastro.
- O botão **Remover** apaga o registro na hora, sem confirmação.
- Depois de salvar ou cancelar, a tela volta para a listagem.

## Perfis (vendedor × gerente)

O toggle **Vendedor / Gerente** no topo da tela troca a visão do sistema. O perfil escolhido fica salvo em `nexus:perfil` (padrão: gerente). Não há login: é uma simulação das duas visões.

| Permissão | Chave | Gerente | Vendedor |
| --- | --- | :---: | :---: |
| Cadastrar, editar, listar e remover clientes | `cliente:gerenciar` | ✔ | ✔ |
| Ver o catálogo de materiais | `material:listar` | ✔ | ✔ |
| Cadastrar, editar e remover materiais | `material:gerenciar` | ✔ | — |
| Listar pedidos e ver detalhes | `pedido:listar` | ✔ | ✔ |
| Cadastrar pedido | `pedido:cadastrar` | ✔ | ✔ |
| Alterar o estado de um pedido | `pedido:alterarEstado` | ✔ | — |
| Remover pedido | `pedido:remover` | ✔ | — |
| Acompanhar solicitações de desconto | `desconto:listar` | ✔ | ✔ |
| Solicitar desconto | `desconto:solicitar` | ✔ | ✔ |
| Aprovar ou cancelar desconto | `desconto:avaliar` | ✔ | — |
| Cadastrar, listar e remover vendedores | `vendedor:gerenciar` | ✔ | — |
| Cadastrar, listar e remover gerentes | `gerente:gerenciar` | ✔ | — |

Como funciona ([`src/perfil/`](src/perfil/)):

| Arquivo | Papel |
| --- | --- |
| `permissoes.ts` | Mapa `PERMISSOES` (perfil → lista de permissões), `NOME_PERFIL` e `temPermissao(perfil, permissao)`. **É o único lugar da regra.** |
| `PerfilProvider.tsx` | Guarda o perfil atual, lê/grava no storage e expõe `perfil`, `alterarPerfil` e `pode`. |
| `PerfilContext.ts` | Contexto e hook `usePerfil()`. |
| `RotaPermitida.tsx` | Envolve uma rota e redireciona para `/` se o perfil não tiver a permissão. |

Menus, rotas e botões perguntam ao perfil atual com `usePerfil().pode("permissao")`. Para mudar quem pode o quê, edite só o mapa `PERMISSOES`; para criar uma permissão nova, adicione-a também ao tipo `Permissao` em [`src/types/Perfil.ts`](src/types/Perfil.ts).

## Adicionando uma nova entidade

Exemplo com `Fornecedor`:

1. **Tipo:** crie `src/types/Fornecedor.ts` com `interface Fornecedor` e `type NovoFornecedor = Omit<Fornecedor, "id" | "criadoEm">`.
2. **Service:** crie `src/services/fornecedorStorage.ts` com `listarFornecedores`, `salvarFornecedor` e `removerFornecedor`, usando a chave `nexus:fornecedores`.
3. **Permissão:** adicione `"fornecedor:gerenciar"` ao tipo `Permissao` e aos perfis que devem ter acesso em `permissoes.ts`.
4. **Páginas:** crie `src/pages/fornecedor/ListarFornecedor.tsx` e `CadastroFornecedor.tsx`, que chamam o service e usam os componentes de `design/`.
5. **Rotas:** registre `/fornecedores` e `/fornecedores/novo` em `AppRoutes.tsx`, envolvendo cada uma em `<RotaPermitida permissao="fornecedor:gerenciar">`.
6. **Menu:** adicione o item no array `menus` do `Header.tsx`, com a permissão em cada link.
7. **Versão dos dados:** só é necessária se você mudar o formato de uma chave que já existe; uma chave nova não precisa de migração.
