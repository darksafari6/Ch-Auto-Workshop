import {useRef,useState} from 'react'
import {ArrowUpRight,Check,ClipboardList,RotateCcw} from 'lucide-react'
import {Button,GlassCard,SectionHeading} from '../ui/Shared.jsx'
import {WorkshopProcess} from '../components/WorkshopProcess.jsx'
import {WorkshopGallery} from '../components/WorkshopAfterword.jsx'
const checks=[['Vehicle details','Have the make, model, year and current mileage to hand.'],['Service history','Bring recent invoices or note the last oil, filter and fluid changes.'],['Symptoms & warning lights','Note when the issue occurs. Save a dashboard photo only when safely parked.'],['Questions for the handover','Ask what was checked, what was repaired and what to monitor next.']]
export function Workshop(){
 const bridge=useRef({jump:null}),[done,setDone]=useState([])
 return <div className="ui-page"><SectionHeading hero label="03 / Workshop field guide" title="Inside the" accent="workshop." description="Follow the work from the first inspection to the handover. Know what to expect and what to bring." image="maintenance" caption="FIG. 03 / MAINTENANCE STUDY"/>
 <WorkshopProcess bridge={bridge}/><WorkshopGallery horizontal/><section className="container ui-checklist ui-block"><div><SectionHeading label="Before your visit" title="The road-ready" accent="checklist." description="A little preparation helps us understand your car. Tick these reminders as you prepare for a visit."/><p className="ui-footnote">A visit planner, not a vehicle safety certificate. Selections last only while this page is open.</p><Button to="/contact/" variant="outline">Arrange a visit <ArrowUpRight size={15}/></Button></div>
 <GlassCard className="ui-checks"><div className="ui-check-count"><ClipboardList size={18}/><span aria-live="polite">{done.length} / {checks.length} READY</span><button disabled={!done.length} onClick={()=>setDone([])} aria-label="Reset checklist"><RotateCcw size={14}/></button></div>{checks.map(([t,p],i)=><label key={t}><input type="checkbox" checked={done.includes(i)} onChange={e=>setDone(e.target.checked?[...done,i]:done.filter(k=>k!==i))}/><span className="ui-checkbox"><Check size={14}/></span><span><strong>{t}</strong><small>{p}</small></span></label>)}</GlassCard></section></div>
}
