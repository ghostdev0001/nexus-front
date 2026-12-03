import type { Material } from "../types/Material.ts";
import { api } from "../services/api.ts";

export async function lA(): Promise<Material[]> {
  try {
    return (await api<Material[]>("/materiais")) ?? [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function salvar(material: Material): Promise<Material> {
  return api<Material>("/materiais", {
    method: "POST",
    body: JSON.stringify(material),
  });
}

export async function editar(
  material: Material,
  nomeOriginal: string = material.nome,
): Promise<Material> {
  return api<Material>(`/materiais/${encodeURIComponent(nomeOriginal)}`, {
    method: "PATCH",
    body: JSON.stringify(material),
  });
}

export async function r(nome: string): Promise<void> {
  await api<void>(`/materiais/${encodeURIComponent(nome)}`, {
    method: "DELETE",
  });
}
