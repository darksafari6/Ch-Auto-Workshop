export const origin='https://ch-autoworkshop.vercel.app'
export const metadata={
 home:['CH Auto Workshop | Precision Automotive Care in Sahiwal','Explore the engine-first assembly studio and diagnostic-first automotive care at Chaudhry Auto Workshop in Sahiwal, Pakistan.'],
 services:['Workshop Services | CH Auto Workshop, Sahiwal','Explore eight workshop services, the signs to look for, and what we inspect before recommending a repair.'],
 about:['Our Approach | CH Auto Workshop, Sahiwal','Meet Chaudhry Auto Workshop in Sahiwal and learn how inspection, clear explanations and safety guide our approach to car care.'],
 workshop:['Inside the Workshop | CH Auto Workshop, Sahiwal','Follow the inspection-to-delivery process, browse the workshop gallery and prepare for a visit with our road-ready checklist.'],
 contact:['Contact & Service Enquiries | CH Auto Workshop, Sahiwal','Call 0301-6105452 or prepare a WhatsApp enquiry for Chaudhry Auto Workshop in Sahiwal. Confirm availability before your visit.'],
 missing:['Page not found | CH Auto Workshop','This page could not be found. Return to the workshop homepage or browse the service directory.'],
}
export const canonical=page=>origin+(page==='home'?'/':`/${page}/`)
export function updateMetadata(page){
 const [title,description]=metadata[page];document.title=title
 for(const [selector,value] of [['meta[name="description"]',description],['meta[property="og:title"]',title],['meta[property="og:description"]',description],['meta[name="twitter:title"]',title],['meta[name="twitter:description"]',description],['meta[name="robots"]',page==='missing'?'noindex,follow':'index,follow']])document.querySelector(selector)?.setAttribute('content',value)
 const url=page==='missing'?origin+location.pathname:canonical(page)
 document.querySelector('link[rel="canonical"]')?.setAttribute('href',url);document.querySelector('meta[property="og:url"]')?.setAttribute('content',url)
}
