import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SiteRouter } from './site-pages.jsx'
import './styles.css'
import './ui/design.css'

createRoot(document.getElementById('root')).render(<StrictMode><SiteRouter/></StrictMode>)
