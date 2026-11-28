import React from 'react';
export function SectionHeading({kicker,title,lead,as:Tag='h2',id,className=''}) {return <div className={`section-heading ${className}`}>{kicker&&<span className="hud-label">{kicker}</span>}<Tag id={id} tabIndex={Tag==='h1'?-1:undefined}>{title}</Tag>{lead&&<p>{lead}</p>}</div>;}
