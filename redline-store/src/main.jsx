import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ShopProvider } from './context/ShopContext.jsx'
import './styles/base.css'
import './styles/layout.css'
import './styles/sections.css'
import './styles/evolution.css'
import './styles/premium.css'
import './styles/glass.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShopProvider>
      <App />
    </ShopProvider>
  </StrictMode>
)


