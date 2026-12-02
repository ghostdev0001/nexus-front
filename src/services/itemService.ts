import { api, listar } from "./api.ts";

export interface Item {
  pedidoId: number;
  nomeMaterial: string;
  quantidade: number;
}

export function listarItens(): Promise<Item[]> {
  return listar<Item>("/itens");
}

export function salvar(item: Item): Promise<Item> {
  return api<Item>("/itens", {
    method: "POST",
    body: JSON.stringify(item),
  });
}
