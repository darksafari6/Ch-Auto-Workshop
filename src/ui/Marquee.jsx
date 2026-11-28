import React from 'react';
export function Marquee({items}){return <div className="ui-marquee" role="img" aria-label={items.join(' · ')}><div className="ui-marquee__track">{[0,1].map(copy=><div className="ui-marquee__group" key={copy} aria-hidden="true">{items.map(item=><span key={item}>{item}<i>✳</i></span>)}</div>)}</div></div>;}
