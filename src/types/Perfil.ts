export type Perfil = "cliente" | "gerente";

export type Permissao =
  | "cliente:gerenciar"
  | "material:listar"
  | "material:gerenciar"
  | "pedido:listar"
  | "pedido:cadastrar"
  | "pedido:alterarEstado"
  | "pedido:remover"
  | "desconto:listar"
  | "desconto:solicitar"
  | "desconto:avaliar"
  | "gerente:gerenciar";
