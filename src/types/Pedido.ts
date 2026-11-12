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
  itens: ItemPedido[];
  valorTotal: number;
  dataEmissao: string; // "AAAA-MM-DD"
  dataVencimento: string; // "AAAA-MM-DD"
  estadoPedido: EstadoPedido;
  formaPagamento: FormaPagamento;
  criadoEm: string;
}

export type NovoPedido = Omit<Pedido, "id" | "criadoEm">;
