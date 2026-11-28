import {ArrowUpRight} from 'lucide-react'
import {Button} from '../ui/Shared.jsx'
export {Header,Footer,Brand} from '../ui/Chrome.jsx'
export function Kicker({children}){return <div className="kicker"><span/>{children}</div>}
export function ContactBand(){return <section className="contact-band"><div className="container"><div><div className="eyebrow">Your next step</div><h2>Let’s talk about your car.</h2></div><Button to="/contact/" variant="light">Request a service <ArrowUpRight size={17}/></Button></div></section>}
