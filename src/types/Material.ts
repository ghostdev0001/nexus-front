export interface Material {
  id: string;
  nome: string;
  valor: number;
  quantidade: number;
  criadoEm: string;
}

export type NovoMaterial = Omit<Material, "id" | "criadoEm">;
