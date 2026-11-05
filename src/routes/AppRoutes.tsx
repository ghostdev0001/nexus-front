import { Route, Routes } from "react-router";
import Home from "../pages/Home.js";
import CadastroCliente from "../pages/cliente/CadastroCliente.tsx";
import ListarCliente from "../pages/cliente/ListarCliente.tsx";
import CadastroMaterial from "../pages/material/CadastroMaterial.tsx";
import ListarMaterial from "../pages/material/ListarMaterial.tsx";

function AppRoutes() {
    return(
        <>
            <Routes>
                <Route path="/" element={<Home />}/>
                <Route path="/clientes" element={<ListarCliente />}/>
                <Route path="/clientes/novo" element={<CadastroCliente />}/>
                <Route path="/materiais" element={<ListarMaterial />}/>
                <Route path="/materiais/novo" element={<CadastroMaterial />}/>
            </Routes>
        </>
    );
}

export default AppRoutes;