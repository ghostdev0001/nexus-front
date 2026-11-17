import { Navigate, Route, Routes } from "react-router";
import Home from "../pages/Home.tsx";
import RotaPermitida from "../perfil/RotaPermitida.tsx";

import CadastroCliente from "../pages/cliente/CadastroCliente.tsx";
import ListarCliente from "../pages/cliente/ListarCliente.tsx";
import EditarCliente from "../pages/cliente/EditarCliente.tsx";
import CadastroMaterial from "../pages/material/CadastroMaterial.tsx";
import ListarMaterial from "../pages/material/ListarMaterial.tsx";
import EditarMaterial from "../pages/material/EditarMaterial.tsx";
import CadastroPedido from "../pages/pedido/CadastroPedido.tsx";
import ListarPedido from "../pages/pedido/ListarPedido.tsx";
import DetalhePedido from "../pages/pedido/DetalhePedido.tsx";
import CadastroVendedor from "../pages/vendedor/CadastroVendedor.tsx";
import ListarVendedores from "../pages/vendedor/ListarVendedor.tsx";
import CadastroGerente from "../pages/gerente/CadastroGerente.tsx";
import ListarGerentes from "../pages/gerente/ListarGerente.tsx";
import ListarDesconto from "../pages/desconto/ListarDesconto.tsx";
import CadastroDesconto from "../pages/desconto/CadastroDesconto.tsx";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/clientes"
        element={<RotaPermitida permissao="cliente:gerenciar"><ListarCliente /></RotaPermitida>}
      />
      <Route
        path="/clientes/novo"
        element={<RotaPermitida permissao="cliente:gerenciar"><CadastroCliente /></RotaPermitida>}
      />
      <Route
        path="/clientes/:id/editar"
        element={<RotaPermitida permissao="cliente:gerenciar"><EditarCliente /></RotaPermitida>}
      />
      <Route
        path="/materiais"
        element={<RotaPermitida permissao="material:listar"><ListarMaterial /></RotaPermitida>}
      />
      <Route
        path="/materiais/novo"
        element={<RotaPermitida permissao="material:gerenciar"><CadastroMaterial /></RotaPermitida>}
      />
      <Route
        path="/materiais/:id/editar"
        element={<RotaPermitida permissao="material:gerenciar"><EditarMaterial /></RotaPermitida>}
      />
      <Route
        path="/pedidos"
        element={<RotaPermitida permissao="pedido:listar"><ListarPedido /></RotaPermitida>}
      />
      <Route
        path="/pedidos/novo"
        element={<RotaPermitida permissao="pedido:cadastrar"><CadastroPedido /></RotaPermitida>}
      />
      <Route
        path="/pedidos/:id"
        element={<RotaPermitida permissao="pedido:listar"><DetalhePedido /></RotaPermitida>}
      />
      <Route
        path="/descontos"
        element={<RotaPermitida permissao="desconto:listar"><ListarDesconto /></RotaPermitida>}
      />
      <Route
        path="/descontos/novo"
        element={<RotaPermitida permissao="desconto:solicitar"><CadastroDesconto /></RotaPermitida>}
      />
      <Route
        path="/vendedores"
        element={<RotaPermitida permissao="vendedor:gerenciar"><ListarVendedores /></RotaPermitida>}
      />
      <Route
        path="/vendedores/novo"
        element={<RotaPermitida permissao="vendedor:gerenciar"><CadastroVendedor /></RotaPermitida>}
      />
      <Route
        path="/gerentes"
        element={<RotaPermitida permissao="gerente:gerenciar"><ListarGerentes /></RotaPermitida>}
      />
      <Route
        path="/gerentes/novo"
        element={<RotaPermitida permissao="gerente:gerenciar"><CadastroGerente /></RotaPermitida>}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
