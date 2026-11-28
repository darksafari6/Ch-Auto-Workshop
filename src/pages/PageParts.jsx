import React from 'react';
import {ArrowUpRight} from 'lucide-react';
import {SectionHeading} from '../ui/SectionHeading.jsx';
import {Button} from '../ui/Button.jsx';
export function PageIntro({kicker,title,lead}){return <section className="inner-hero"><div className="inner-hero__grid" aria-hidden="true"/><SectionHeading as="h1" id="page-heading" kicker={kicker} title={title} lead={lead}/><div className="inner-hero__mark" aria-hidden="true"><span>CH</span><small>SAHIWAL<br/>PAKISTAN</small></div><div className="inner-hero__index" aria-hidden="true">CH AUTO / WORKSHOP STANDARD <span>↓</span></div></section>;}
export function PageCTA({title='Ready when your car is?',text='Tell us what the vehicle is doing. We will help you choose the right next step.'}){return <section className="inner-cta"><div><span className="hud-label">CH AUTO / SAHIWAL</span><h2>{title}</h2><p>{text}</p></div><Button href="/contact/">Request a service <ArrowUpRight size={17}/></Button></section>;}
