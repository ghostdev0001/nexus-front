import type { EstadoPedido, FormaPagamento } from "../types/Pedido.ts";
import type { Material } from "../types/Material.ts";
import { aplicarDesconto } from "../utils/desconto.ts";
import { api, listar } from "./api.ts";
import { listarItens, salvar as salvarItem, type Item } from "./itemService.ts";
import { lA as listarMateriais } from "./materialService.ts";
import { salvar as salvarPagamento } from "./pagamentoService.ts";
import { listarDescontos, temSolicitacaoAtiva, type Solicitacao } from "./descontoService.ts";

/** Pedido como a API devolve. */
export interface PedidoApi {
  id: number;
  clienteNome: string;
  dataVencimento: string;
  estadoPedido: EstadoPedido;
}

export interface NovoPedidoApi {
  clienteNome: string;
  dataVencimento: string;
  estadoPedido: EstadoPedido;
  pagamentoId: number;
}

export interface ItemDoPedido {
  nomeMaterial: string;
  quantidade: number;
  valorUnitario: number;
}

/** Pedido com itens, valores e desconto, montado a partir de itens, materiais e solicitações. */
export interface PedidoCompleto extends PedidoApi {
  itens: ItemDoPedido[];
  /** Soma dos itens, sem desconto. */
  valorBruto: number;
  /** Percentual da solicitação de desconto aprovada (0 se não houver). */
  percentualDesconto: number;
  /** Valor final, já com o desconto aplicado. */
  valorTotal: number;
  /** Tem solicitação de desconto pendente ou aprovada. */
  solicitacaoAtiva: boolean;
}

export interface DadosNovoPedido {
  clienteNome: string;
  dataVencimento: string;
  formaPagamento: FormaPagamento;
  itens: Pick<Item, "nomeMaterial" | "quantidade">[];
}

export function listarPedidos(): Promise<PedidoApi[]> {
  return listar<PedidoApi>("/pedidos");
}

export function buscarPedido(id: number): Promise<PedidoApi> {
  return api<PedidoApi>(`/pedidos/${id}`);
}

export function salvar(pedido: NovoPedidoApi): Promise<PedidoApi> {
  return api<PedidoApi>("/pedidos", {
    method: "POST",
    body: JSON.stringify(pedido),
  });
}

export function editar(id: number, dados: Partial<NovoPedidoApi>): Promise<PedidoApi> {
  return api<PedidoApi>(`/pedidos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(dados),
  });
}

export async function remover(id: number): Promise<void> {
  await api<void>(`/pedidos/${id}`, {
    method: "DELETE",
  });
}

/**
 * Cria o pedido completo. A API exige o id de um registro para criar o próximo,
 * então a ordem é: pagamento (pendente) → pedido (pendente) → itens.
 */
export async function criarPedido(dados: DadosNovoPedido): Promise<PedidoApi> {
  const pagamento = await salvarPagamento({
    estadoPagamento: "PENDENTE",
    formaPagamento: dados.formaPagamento,
  });
  const pedido = await salvar({
    clienteNome: dados.clienteNome,
    dataVencimento: dados.dataVencimento,
    estadoPedido: "PENDENTE",
    pagamentoId: pagamento.id,
  });
  await Promise.all(dados.itens.map((item) => salvarItem({ ...item, pedidoId: pedido.id })));
  return pedido;
}

function montar(
  pedido: PedidoApi,
  itens: Item[],
  materiais: Material[],
  descontos: Solicitacao[],
): PedidoCompleto {
  const itensDoPedido = itens
    .filter((i) => i.pedidoId === pedido.id)
    .map((i) => ({
      nomeMaterial: i.nomeMaterial,
      quantidade: i.quantidade,
      valorUnitario: Number(materiais.find((m) => m.nome === i.nomeMaterial)?.valor ?? 0),
    }));
  const valorBruto = itensDoPedido.reduce((total, i) => total + i.valorUnitario * i.quantidade, 0);
  const percentualDesconto =
    descontos.find((d) => d.pedidoId === pedido.id && d.estadoSolicitacao === "APROVADA")
      ?.desconto ?? 0;

  return {
    ...pedido,
    itens: itensDoPedido,
    valorBruto,
    percentualDesconto,
    valorTotal: aplicarDesconto(valorBruto, percentualDesconto),
    solicitacaoAtiva: temSolicitacaoAtiva(pedido.id, descontos),
  };
}

export async function listarPedidosCompletos(): Promise<PedidoCompleto[]> {
  const [pedidos, itens, materiais, descontos] = await Promise.all([
    listarPedidos(),
    listarItens(),
    listarMateriais(),
    listarDescontos(),
  ]);
  return pedidos.map((p) => montar(p, itens, materiais, descontos));
}

export async function buscarPedidoCompleto(id: number): Promise<PedidoCompleto> {
  const [pedido, itens, materiais, descontos] = await Promise.all([
    buscarPedido(id),
    listarItens(),
    listarMateriais(),
    listarDescontos(),
  ]);
  return montar(pedido, itens, materiais, descontos);
}
