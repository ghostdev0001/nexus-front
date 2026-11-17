import type { Cliente } from "../types/Cliente.ts";
import type { Pedido } from "../types/Pedido.ts";

/**
 * Controle de versão dos dados salvos no navegador.
 * Quando o formato dos dados muda, aumentamos VERSAO_ATUAL e:
 * - se dá para converter os dados, adicionamos uma migração;
 * - se não dá, apagamos as chaves incompatíveis.
 *
 * v2: separação Cliente × Vendedor e desconto no pedido (valorBruto/percentualDesconto).
 * v3: pedido guarda a categoria do cliente (tipoCliente), usada nas opções de desconto.
 */
const CHAVE_VERSAO = "nexus:versao-dados";
const VERSAO_ATUAL = "3";
const CHAVES_ANTERIORES_V2 = ["nexus:clientes", "nexus:vendedores", "nexus:pedidos", "nexus:descontos"];

function ler<T>(chave: string): T[] {
  const dados = localStorage.getItem(chave);
  return dados ? (JSON.parse(dados) as T[]) : [];
}

/** Preenche tipoCliente nos pedidos a partir do cadastro atual do cliente. */
function migrarParaV3() {
  const clientes = ler<Cliente>("nexus:clientes");
  const pedidos = ler<Partial<Pedido> & Pick<Pedido, "clienteId">>("nexus:pedidos").map((p) => ({
    ...p,
    tipoCliente: p.tipoCliente ?? clientes.find((c) => c.id === p.clienteId)?.tipo ?? "basico",
  }));
  localStorage.setItem("nexus:pedidos", JSON.stringify(pedidos));
}

export function atualizarDadosSalvos() {
  try {
    const versao = localStorage.getItem(CHAVE_VERSAO);
    if (versao === VERSAO_ATUAL) return;

    if (versao === "2") {
      migrarParaV3();
    } else {
      // Anterior à v2: formato incompatível, não dá para converter.
      CHAVES_ANTERIORES_V2.forEach((chave) => localStorage.removeItem(chave));
    }
    localStorage.setItem(CHAVE_VERSAO, VERSAO_ATUAL);
  } catch {
    // Sem storage disponível (ou dados corrompidos): segue sem migrar.
  }
}
