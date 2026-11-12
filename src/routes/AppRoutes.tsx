import { Route, Routes } from "react-router";
import Home from "../pages/Home.js";
import CadastroCliente from "../pages/cliente/CadastroCliente.tsx";
import ListarCliente from "../pages/cliente/ListarCliente.tsx";
import CadastroMaterial from "../pages/material/CadastroMaterial.tsx";
import ListarMaterial from "../pages/material/ListarMaterial.tsx";
import CadastroPedido from "../pages/pedido/CadastroPedido.tsx";
import ListarPedido from "../pages/pedido/ListarPedido.tsx";
import CadastroGerente from "../pages/gerente/CadastroGerente.tsx";
import ListarGerentes from "../pages/gerente/ListarGerente.tsx";

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/clientes" element={<ListarCliente />} />
        <Route path="/clientes/novo" element={<CadastroCliente />} />
        <Route path="/materiais" element={<ListarMaterial />} />
        <Route path="/materiais/novo" element={<CadastroMaterial />} />
        <Route path="/gerentes/novo" element={<CadastroGerente />} />
        <Route path="/gerentes/novo" element={<ListarGerentes />} />
        <Route path="/pedidos" element={<ListarPedido />} />
        <Route path="/pedidos/novo" element={<CadastroPedido />} />
      </Routes>
    </>
  );
}

export default AppRoutes;
