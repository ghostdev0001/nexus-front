import type { ButtonHTMLAttributes } from "react";

export type VarianteBotao = "principal" | "secundario" | "perigo" | "sucesso";

export interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotao;
}

function Botao({ variante = "principal", type = "button", className, ...props }: BotaoProps) {
  const classes = ["botao", `botao-${variante}`, className].filter(Boolean).join(" ");
  return <button type={type} className={classes} {...props} />;
}

export default Botao;
