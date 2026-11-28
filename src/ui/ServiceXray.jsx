import React from 'react';
import { services, serviceSlug } from '../data/services.js';
import { sceneConfig as config } from '../scene/assembly.config.js';

export default function ServiceXray({sectionRef, selected, onSelect, status}) {
  return <section ref={sectionRef} className="xray-section" aria-labelledby="xray-title">
    <div className="xray-sticky">
      <div className="xray-heading"><span className="hud-label">01 / SERVICE X-RAY</span><h2 id="xray-title">Care for every<br/><em>moving part.</em></h2><p>Choose a service to explore the systems we inspect.</p></div>
      <div className="xray-panel">
        <div className="xray-panel-label"><span>SELECT A SERVICE</span><span>08 / SYSTEMS</span></div>
        <div className="xray-services">{services.map(([name,,Icon],index)=>{
          const id=serviceSlug(name), mapping=config.showroom.services.find(item=>item.slug===id);
          return <button type="button" key={id} className={selected===id?'active':''} aria-pressed={selected===id} onMouseEnter={()=>onSelect(mapping)} onFocus={()=>onSelect(mapping)} onClick={()=>onSelect(mapping)}><span className="xray-num">{String(index+1).padStart(2,'0')}</span><Icon aria-hidden="true"/><strong>{name}</strong><span className="xray-arrow">↗</span></button>;
        })}</div>
        <p className="xray-status" role="status" aria-live="polite">{status}</p>
        <a className="xray-service-link" href={`/services/#${selected}`}>Explore this service ↗</a>
      </div>
      <div className="xray-caption" aria-hidden="true">CH AUTO / SYSTEM VIEW <span>●</span></div>
    </div>
  </section>;
}
