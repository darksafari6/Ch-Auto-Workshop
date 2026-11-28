import { useEffect,useLayoutEffect } from 'react'
import { Header, Footer } from './ui/Chrome.jsx'
import { Curtain } from './ui/Curtain.jsx'
import { Button } from './ui/Shared.jsx'
import { theme } from './ui/tokens.js'
import { updateMetadata } from './lib/seo.js'
import { Home } from './pages/Home.jsx'
import { Services, Workshop, About, Contact } from './pages/Pages.jsx'
import { useLocation,bindHistory } from './navigation.jsx'
export { navigate } from './navigation.jsx'
const pages={home:Home,services:Services,workshop:Workshop,about:About,contact:Contact}
function NotFound(){return <section className="container ui-not-found"><span className="ui-eyebrow">404 / Route not found</span><h1>Wrong turn.</h1><p>We couldn’t find that page. The workshop is one click away.</p><Button to="/">Back to the workshop</Button></section>}
export function SiteRouter() {
  const location=useLocation(),path=location.pathname.replace(/\/$/,'')
  const page=path===''?'home':/^\/(services|about|workshop|contact)$/.test(path)?path.slice(1):'missing'
  const Page=pages[page]||NotFound
  useEffect(bindHistory,[])
  useLayoutEffect(()=>{updateMetadata(page)},[page])
  return <div className="studio-site" style={theme}><a href="#main" className="skip-link">Skip to content</a><Header/><main id="main"><Page key={location.pathname+location.search}/></main><Footer/><Curtain/></div>
}
