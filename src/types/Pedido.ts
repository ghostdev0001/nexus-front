import type { TipoCliente } from "./Cliente.ts";

export type EstadoPedido = "APROVADO" | "PENDENTE" | "CANCELADO";

export type FormaPagamento = "LIMITE" | "DINHEIRO" | "PIX";

export interface ItemPedido {
  materialId: string;
  nomeMaterial: string;
  valorUnitario: number;
  quantidade: number;
}

export interface Pedido {
  id: string;
  clienteId: string;
  nomeCliente: string;
  /** Categoria do cliente no momento do pedido (define o desconto padrão e as opções de solicitação). */
  tipoCliente: TipoCliente;
  itens: ItemPedido[];
  /** Soma dos itens, sem desconto. */
  valorBruto: number;
  /** Desconto vigente: 5% automático para VIP, ou o percentual de uma solicitação aprovada. */
  percentualDesconto: number;
  /** Valor final, já com o desconto aplicado. */
  valorTotal: number;
  /** Data e hora (ISO) em que o pedido foi solicitado. Definida automaticamente ao salvar. */
  dataEmissao: string;
  dataVencimento: string;
  estadoPedido: EstadoPedido;
  formaPagamento: FormaPagamento;
  criadoEm: string;
}

export type NovoPedido = Omit<Pedido, "id" | "criadoEm" | "dataEmissao">;
