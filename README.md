# Nexus Front

Front-end do Nexus, feito com React, TypeScript e Vite. Por enquanto tem cadastro e listagem de **clientes**, **materiais**, **gerentes** e **pedidos**.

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
├── components/   # componentes de layout (ex.: Header)
├── design/       # tokens de cor/fonte e componentes visuais (Botao, CabecalhoPagina...)
├── pages/        # telas, agrupadas por entidade
│   ├── cliente/
│   ├── gerente/
│   ├── material/
│   └── pedido/
├── routes/       # mapeamento de URLs para páginas
├── services/     # leitura e gravação dos dados
└── types/        # formato dos dados (tipos TypeScript)
```

As camadas têm responsabilidades separadas:

```
pages  ──chama──▶  services  ──usa──▶  types
(tela)             (dados)             (formato)
```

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

Ter os tipos em um lugar só garante que, ao adicionar ou mudar um campo, o compilador aponte todos os pontos do código que precisam de ajuste.

### Services

[`src/services/`](src/services/) concentra o acesso aos dados: listar, salvar e remover. As páginas chamam essas funções e não sabem onde nem como os dados são guardados.

Hoje cada service grava no `localStorage`, usando uma chave por entidade (`nexus:clientes`, `nexus:materiais`, `nexus:gerentes`, `nexus:pedidos`). Todos seguem o mesmo padrão:

| Função | O que faz |
| --- | --- |
| `listarX()` | Lê a lista do storage. Retorna `[]` se estiver vazia ou corrompida. |
| `salvarX(dados: NovoX)` | Gera `id` (`crypto.randomUUID()`) e `criadoEm` (data ISO), adiciona o item e retorna o registro completo. |
| `removerX(id)` | Remove o item com o `id` informado. |
| `gravar(lista)` | Função interna (não exportada) que serializa e salva a lista. |

**Por que essa camada existe:** quando houver uma API, basta reescrever os services (por exemplo, trocar o `localStorage` por `fetch`), sem mexer nas telas. A única mudança nas páginas será tratar o retorno assíncrono (`async`/`await`). Regras como a geração de `id` e da data também ficam em um único ponto.

### Design

[`src/design/`](src/design/) concentra a identidade visual: cores, fontes e os componentes básicos de interface.

| Arquivo | O que tem |
| --- | --- |
| `tokens.css` | Variáveis de cor, fonte, raio e sombra (`--cor-primaria`, `--fonte-base`...). É o único lugar com valores de cor. |
| `componentes.css` | Estilos dos componentes da pasta. |
| `Botao.tsx` | Botão com `variante` `"principal"` (padrão), `"secundario"` ou `"perigo"`. Usa `type="button"` por padrão. |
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

### Pages e rotas

[`src/pages/`](src/pages/) contém as telas, e [`src/routes/AppRoutes.tsx`](src/routes/AppRoutes.tsx) associa cada URL a uma tela:

| Rota | Página |
| --- | --- |
| `/` | `Home` |
| `/clientes` | `ListarCliente` |
| `/clientes/novo` | `CadastroCliente` |
| `/materiais` | `ListarMaterial` |
| `/materiais/novo` | `CadastroMaterial` |
| `/gerentes` | `ListarGerentes` |
| `/gerentes/novo` | `CadastroGerente` |
| `/pedidos` | `ListarPedido` |
| `/pedidos/novo` | `CadastroPedido` |

Cada entidade também tem um menu no [`Header`](src/components/Header.tsx), com os links de cadastro e listagem. Para adicionar um menu, inclua um item no array `menus`.

## Gerentes

Cadastro simples, sem dependência de outras entidades. Os dados ficam na chave `nexus:gerentes`.

### Campos

| Campo | Tipo | Observação |
| --- | --- | --- |
| `nome` | `string` | Obrigatório. |
| `email` | `string` | Obrigatório. |
| `telefone` | `string` | Obrigatório. |
| `cpf` | `number` | Obrigatório. Guardado só com os dígitos. |

### Cadastro e listagem

- No formulário, o CPF aceita só dígitos (até 11) e é formatado como `000.000.000-00` enquanto se digita.
- O CPF é salvo como `number`, então **zeros à esquerda se perdem** (`012...` vira `12...`). A listagem completa os zeros com `padStart(11, "0")` antes de formatar.
- A listagem tem busca pelo nome (ignora acentos e maiúsculas) e mostra nome, e-mail, telefone, CPF e data de cadastro.
- O botão **Remover** pede confirmação antes de apagar o gerente.

Depois de salvar ou cancelar, a tela volta para a listagem (`/gerentes`).

## Pedidos

Um pedido liga um **cliente** a um ou mais **materiais**. Por isso, a tela de cadastro só abre o formulário se já existir pelo menos um cliente e um material cadastrados; caso contrário, mostra um aviso com link para o cadastro que falta.

### Campos

| Campo | Tipo | Observação |
| --- | --- | --- |
| `clienteId` / `nomeCliente` | `string` | Cliente escolhido no select. |
| `itens` | `ItemPedido[]` | Materiais do pedido (veja abaixo). |
| `valorTotal` | `number` | Soma de `valorUnitario × quantidade` de todos os itens. |
| `dataEmissao` | `string` (`"AAAA-MM-DD"`) | Vem preenchida com a data de hoje. |
| `dataVencimento` | `string` (`"AAAA-MM-DD"`) | Obrigatória. |
| `estadoPedido` | `"APROVADO" \| "PENDENTE" \| "CANCELADO"` | Padrão: `PENDENTE`. |
| `formaPagamento` | `"LIMITE" \| "DINHEIRO" \| "PIX"` | Padrão: `PIX`. |

Cada item (`ItemPedido`) guarda `materialId`, `nomeMaterial`, `valorUnitario` e `quantidade`. O nome e o valor do material são **copiados** para o pedido no momento do cadastro: se o material for alterado ou removido depois, o pedido continua mostrando os dados da época da venda.

### Regras do cadastro

- O cliente é obrigatório.
- O pedido precisa ter **pelo menos um item**.
- A quantidade de cada item deve ser um número inteiro maior que zero.
- Adicionar um material que já está no pedido **soma a quantidade** na linha existente, em vez de criar uma linha duplicada.
- Data de emissão e data de vencimento são obrigatórias, e o **vencimento não pode ser anterior à emissão**.
- Com forma de pagamento **`LIMITE`**, o total do pedido não pode ultrapassar o `limiteCredito` do cliente.

Depois de salvar ou cancelar, a tela volta para a listagem (`/pedidos`).

### Listagem

- Busca pelo nome do cliente (ignora acentos e maiúsculas) e filtro por estado.
- A coluna **Itens** mostra só o primeiro material e um contador `+N` com os demais; clicar no item expande a lista completa com as quantidades.
- O estado aparece como etiqueta colorida: verde para aprovado, amarelo para pendente e vermelho para cancelado.
- O botão **Remover** pede confirmação antes de apagar o pedido.

## Perfis (cliente × gerente)

O toggle **Cliente / Gerente** no topo da tela troca a visão do sistema. O perfil escolhido fica salvo em `nexus:perfil` (padrão: gerente).

| Permissão | Gerente | Cliente |
| --- | :---: | :---: |
| Cadastrar, editar e listar clientes | ✔ | — |
| Ver o catálogo de materiais | ✔ | ✔ |
| Cadastrar, editar e remover materiais | ✔ | — |
| Cadastrar pedido, listar e ver detalhes | ✔ | ✔ |
| Alterar o estado de um pedido | ✔ | — |
| Remover pedido | ✔ | — |
| Solicitar desconto e acompanhar solicitações | ✔ | ✔ |
| Aprovar ou cancelar desconto | ✔ | — |
| Cadastrar e listar gerentes | ✔ | — |

A regra fica toda em [`src/perfil/permissoes.ts`](src/perfil/permissoes.ts). Menus, rotas e botões perguntam ao perfil atual com `usePerfil().pode("permissao")`; uma rota sem permissão (`RotaPermitida`) redireciona para o início. Para mudar a regra, edite só esse mapa.

## Adicionando uma nova entidade

Exemplo com `Fornecedor`:

1. **Tipo:** crie `src/types/Fornecedor.ts` com `interface Fornecedor` e `type NovoFornecedor = Omit<Fornecedor, "id" | "criadoEm">`.
2. **Service:** crie `src/services/fornecedorStorage.ts` com `listarFornecedores`, `salvarFornecedor` e `removerFornecedor`, usando a chave `nexus:fornecedores`.
3. **Páginas:** crie `src/pages/fornecedor/ListarFornecedor.tsx` e `CadastroFornecedor.tsx`, que chamam o service.
4. **Rotas:** registre `/fornecedores` e `/fornecedores/novo` em `AppRoutes.tsx`.
5. **Menu:** adicione o item no array `menus` do `Header.tsx`.
