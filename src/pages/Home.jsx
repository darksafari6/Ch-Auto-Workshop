import { AssemblyHero } from '../scene/AssemblyHero.jsx';
import { useState,useRef } from 'react';
import { ServiceXray } from '../components/ServiceXray.jsx';
import { WorkshopProcess } from '../components/WorkshopProcess.jsx';
import { TrustBand, WorkshopGallery, HomeContact } from '../components/WorkshopAfterword.jsx';
import { ServiceDialog } from '../components/Dialogs';
export function Home() {
    const [selected, setSelected] = useState(null);
    const bridge=useRef({dock:null,selection:null,focus:null,jump:null});
    return <div className="ch-home"><AssemblyHero bridge={bridge}/><ServiceXray bridge={bridge} onDetail={setSelected}/><WorkshopProcess bridge={bridge}/><TrustBand/><WorkshopGallery/><HomeContact/>{selected&&<ServiceDialog service={selected} close={()=>setSelected(null)}/>}</div>;
}
