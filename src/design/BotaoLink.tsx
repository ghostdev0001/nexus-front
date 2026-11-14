import { Link, type LinkProps } from "react-router";
import type { VarianteBotao } from "./Botao.tsx";

export interface BotaoLinkProps extends LinkProps {
  variante?: VarianteBotao;
}

function BotaoLink({ variante = "principal", className, ...props }: BotaoLinkProps) {
  const classes = ["botao", `botao-${variante}`, className].filter(Boolean).join(" ");
  return <Link className={classes} {...props} />;
}

export default BotaoLink;
