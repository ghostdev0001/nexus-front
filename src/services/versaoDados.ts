const CHAVES_ANTIGAS = [
  "nexus:versao-dados",
  "nexus:clientes",
  "nexus:vendedores",
  "nexus:pedidos",
  "nexus:descontos",
];

export function atualizarDadosSalvos() {
  try {
    CHAVES_ANTIGAS.forEach((chave) => localStorage.removeItem(chave));
  } catch {
  }
}
