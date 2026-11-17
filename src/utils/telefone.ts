
export const REGEX_TELEFONE = /^\([1-9]{2}\) (?:9\d{4}|[2-5]\d{3})-\d{4}$/;

export const MENSAGEM_TELEFONE_INVALIDO =
  "Informe um telefone válido: (00) 0000-0000 para fixo ou (00) 90000-0000 para celular.";

export function telefoneValido(telefone: string): boolean {
  return REGEX_TELEFONE.test(telefone);
}

export function mascararTelefone(texto: string): string {
  const digitos = texto.replace(/\D/g, "").slice(0, 11);

  if (digitos.length <= 2) return digitos.replace(/^(\d{1,2})$/, "($1");
  if (digitos.length <= 6) return digitos.replace(/^(\d{2})(\d+)$/, "($1) $2");
  if (digitos.length <= 10) return digitos.replace(/^(\d{2})(\d{4})(\d+)$/, "($1) $2-$3");
  return digitos.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
}
