# Nexus Front

Front-end do Nexus, feito com React, TypeScript e Vite. Por enquanto tem cadastro e listagem de **clientes** e **materiais**.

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
├── components/   # componentes reutilizáveis (ex.: Header)
├── pages/        # telas, agrupadas por entidade
│   ├── cliente/
│   └── material/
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

Hoje cada service grava no `localStorage`, usando uma chave por entidade (`nexus:clientes`, `nexus:materiais`). Todos seguem o mesmo padrão:

| Função | O que faz |
| --- | --- |
| `listarX()` | Lê a lista do storage. Retorna `[]` se estiver vazia ou corrompida. |
| `salvarX(dados: NovoX)` | Gera `id` (`crypto.randomUUID()`) e `criadoEm` (data ISO), adiciona o item e retorna o registro completo. |
| `removerX(id)` | Remove o item com o `id` informado. |
| `gravar(lista)` | Função interna (não exportada) que serializa e salva a lista. |

**Por que essa camada existe:** quando houver uma API, basta reescrever os services (por exemplo, trocar o `localStorage` por `fetch`), sem mexer nas telas. A única mudança nas páginas será tratar o retorno assíncrono (`async`/`await`). Regras como a geração de `id` e da data também ficam em um único ponto.

### Pages e rotas

[`src/pages/`](src/pages/) contém as telas, e [`src/routes/AppRoutes.tsx`](src/routes/AppRoutes.tsx) associa cada URL a uma tela:

| Rota | Página |
| --- | --- |
| `/` | `Home` |
| `/clientes` | `ListarCliente` |
| `/clientes/novo` | `CadastroCliente` |
| `/materiais` | `ListarMaterial` |
| `/materiais/novo` | `CadastroMaterial` |

## Adicionando uma nova entidade

Exemplo com `Pedido`:

1. **Tipo:** crie `src/types/Pedido.ts` com `interface Pedido` e `type NovoPedido = Omit<Pedido, "id" | "criadoEm">`.
2. **Service:** crie `src/services/pedidoStorage.ts` com `listarPedidos`, `salvarPedido` e `removerPedido`, usando a chave `nexus:pedidos`.
3. **Páginas:** crie `src/pages/pedido/ListarPedido.tsx` e `CadastroPedido.tsx`, que chamam o service.
4. **Rotas:** registre `/pedidos` e `/pedidos/novo` em `AppRoutes.tsx`.
