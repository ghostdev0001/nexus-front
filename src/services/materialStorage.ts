import type { Material, NovoMaterial } from "../types/Material.ts";

const CHAVE = "nexus:materiais";

export function listarMateriais(): Material[] {
  try {
    const dados = localStorage.getItem(CHAVE);
    return dados ? (JSON.parse(dados) as Material[]) : [];
  } catch {
    return [];
  }
}

function gravar(materiais: Material[]) {
  localStorage.setItem(CHAVE, JSON.stringify(materiais));
}

export function salvarMaterial(dados: NovoMaterial): Material {
  const material: Material = {
    ...dados,
    id: crypto.randomUUID(),
    criadoEm: new Date().toISOString(),
  };
  gravar([...listarMateriais(), material]);
  return material;
}

export function removerMaterial(id: string) {
  gravar(listarMateriais().filter((m) => m.id !== id));
}

export function buscarMaterial(id: string): Material | undefined {
  return listarMateriais().find((m) => m.id === id);
}

export function atualizarMaterial(id: string, dados: NovoMaterial) {
  gravar(listarMateriais().map((m) => (m.id === id ? { ...m, ...dados } : m)));
}
