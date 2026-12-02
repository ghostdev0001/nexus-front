import type { FormaPagamento } from "../types/Pedido.ts";
import { api } from "./api.ts";

export type EstadoPagamento = "PAGO" | "PENDENTE" | "CANCELADO";

export interface Pagamento {
  id: number;
  estadoPagamento: EstadoPagamento;
  formaPagamento: FormaPagamento;
}

export function salvar(pagamento: Omit<Pagamento, "id">): Promise<Pagamento> {
  return api<Pagamento>("/pagamentos", {
    method: "POST",
    body: JSON.stringify(pagamento),
  });
}
