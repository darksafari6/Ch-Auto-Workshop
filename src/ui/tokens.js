export const colors={
  background:'#101311',surface:'#171b18',panel:'#202521',text:'#f0f2e9',muted:'#a2aba1',faint:'#838d85',line:'#343b35',accent:'#c4f187',
  teal:'#83cdb3',gold:'#cbb385',light:'#f1f0e7',fill:'#bfccd1',rim:'#dbedbd',metal:'#a7ada8',paint:'#929e94',glass:'#17221d',rubber:'#222723',
}
export const theme=Object.fromEntries(Object.entries({...colors,
  display:"'DM Sans',Arial,sans-serif",mono:"'Workshop Mono','Courier New',monospace",'type-hero':'clamp(3rem,6.2vw,6.5rem)','type-title':'clamp(2rem,3.5vw,3.75rem)','type-body':'0.9375rem','type-label':'0.625rem',
  'space-1':'4px','space-2':'8px','space-3':'12px','space-4':'16px','space-6':'24px','space-8':'32px','space-12':'48px','space-16':'64px','radius-sm':'4px','radius-md':'7px',
  'glass-fill':'linear-gradient(115deg,color-mix(in srgb,var(--panel) 88%,transparent),color-mix(in srgb,var(--surface) 93%,transparent))','glass-blur':'blur(14px)','glass-edge':'1px solid var(--line)',
  'button-fill':'var(--accent)','button-ink':'var(--background)','focus-ring':'2px solid var(--teal)',
}).map(([key,value])=>[`--${key}`,value]))
