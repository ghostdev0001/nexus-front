import type { Material } from "../types/Material.ts";

export async function lA(): Promise<Material[]> {
  try {
    const res = await fetch('http://localhost:8080/materiais');
    const dados = await res.json()
    return dados;
  } catch (e) {
    console.error(e)
  }
}


export async function salvar(material: Material) {
  await fetch('http://localhost:8080/materiais', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(material)
  })
}

export async function r(nome: string) {
  await fetch(`http://localhost:8080/materiais/${nome}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(nome)
  })
}


export async function editar(material: Material) {
  await fetch(`http://localhost:8080/materiais/${material.nome}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(material)
  })
}
