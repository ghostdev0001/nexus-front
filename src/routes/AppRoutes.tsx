import { Navigate, Route, Routes } from "react-router";
import Home from "../pages/Home.tsx";

import CadastroCliente from "../pages/cliente/CadastroCliente.tsx";
import ListarCliente from "../pages/cliente/ListarCliente.tsx";
import EditarCliente from "../pages/cliente/EditarCliente.tsx";
import CadastroMaterial from "../pages/material/CadastroMaterial.tsx";
import ListarMaterial from "../pages/material/ListarMaterial.tsx";
import EditarMaterial from "../pages/material/EditarMaterial.tsx";
import CadastroPedido from "../pages/pedido/CadastroPedido.tsx";
import ListarPedido from "../pages/pedido/ListarPedido.tsx";
import DetalhePedido from "../pages/pedido/DetalhePedido.tsx";
import ListarDesconto from "../pages/desconto/ListarDesconto.tsx";
import CadastroDesconto from "../pages/desconto/CadastroDesconto.tsx";
import Login from "../pages/auth/TelaLogin.tsx";
import CadastroGerente from "../pages/gerente/CadastroGerente.tsx";
import EditarGerente from "../pages/gerente/EditarGerente.tsx";
import ListarGerente from "../pages/gerente/ListarGerente.tsx";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<Home />} />

      <Route path="/clientes" element={<ListarCliente />} />
      <Route path="/clientes/novo" element={<CadastroCliente />} />
      <Route path="/clientes/:id/editar" element={<EditarCliente />} />
      <Route path="/materiais" element={<ListarMaterial />} />
      <Route path="/materiais/novo" element={<CadastroMaterial />} />
      <Route path="/materiais/:id/editar" element={<EditarMaterial />} />
      <Route path="/pedidos" element={<ListarPedido />} />
      <Route path="/pedidos/novo" element={<CadastroPedido />} />
      <Route path="/pedidos/:id" element={<DetalhePedido />} />
      <Route path="/descontos" element={<ListarDesconto />} />
      <Route path="/descontos/novo" element={<CadastroDesconto />} />

      <Route path="/gerentes" element={<ListarGerente />} />
      <Route path="/gerentes/novo" element={<CadastroGerente />} />
      <Route path="/gerentes/:cpf/editar" element={<EditarGerente />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
