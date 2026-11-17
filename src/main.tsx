import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './design/tokens.css'
import './design/componentes.css'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router'
import PerfilProvider from './perfil/PerfilProvider.tsx'
import { atualizarDadosSalvos } from './services/versaoDados.ts'

atualizarDadosSalvos()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <PerfilProvider>
        <App />
      </PerfilProvider>
    </BrowserRouter>
  </StrictMode>,
)
