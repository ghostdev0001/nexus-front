import { Route, Routes } from "react-router";
import Home from "../pages/Home.js";
import CadastroCliente from "../pages/cliente/CadastroCliente.tsx";
import CadastroMaterial from "../pages/material/CadastroMaterial.tsx";

function AppRoutes() {
    return(
        <>
            <Routes>
                <Route path="/" element={<Home />}/>
                <Route path="/clientes/novo" element={<CadastroCliente />}/>
                <Route path="/materiais/novo" element={<CadastroMaterial />}/>
            </Routes>
        </>
    );
}

export default AppRoutes;