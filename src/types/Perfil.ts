export type Perfil = "vendedor" | "gerente";

export type Permissao =
  | "cliente:gerenciar"
  | "vendedor:gerenciar"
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
