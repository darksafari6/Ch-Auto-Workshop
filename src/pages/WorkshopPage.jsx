import React from 'react';
import {CheckCircle2,ArrowUpRight} from 'lucide-react';
import {PageIntro,PageCTA} from './PageParts.jsx';
import {ProcessStrip,WorkshopGallery} from '../ui/HomeSections.jsx';
import {SectionHeading} from '../ui/SectionHeading.jsx';
import {Reveal} from '../ui/Reveal.jsx';
import {Marquee} from '../ui/Marquee.jsx';
const checks=['Braking feel','Starting response','Fluid condition','Warning lights','Steering / suspension','Customer explanation'];
export function WorkshopPage(){return <><PageIntro kicker="03 / WORKSHOP" title={<>Inside the garage.<br/><em>Behind every road-ready car.</em></>} lead="A workshop guide for drivers who want to understand what happens between the warning light and the finished repair."/><ProcessStrip/><WorkshopGallery/><section className="road-check inner-section"><Reveal><SectionHeading kicker="ROAD-READY CHECK" title={<>Before the keys go back, <em>the details matter.</em></>} lead="The checks depend on the vehicle and the work agreed. These are examples of what may be reviewed."/></Reveal><div className="road-check__grid">{checks.map(item=><div key={item}><CheckCircle2 size={19}/><span>{item}</span><ArrowUpRight size={15}/></div>)}</div></section><Marquee items={['Engine','Brakes','Battery','Steering','Suspension','Maintenance']}/><PageCTA title="Bring us the symptom." text="You do not need to know the mechanical name for the problem. Tell us what the car is doing."/></>}
