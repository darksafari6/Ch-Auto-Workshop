import {business} from './site.config.js';
export function whatsappUrl({name,phone,model,service,message}) {
  const lines=['Hello CH Auto Workshop, I would like to ask about a service.',`Name: ${name.trim()}`,`Phone: ${phone.trim()}`,`Car model: ${model.trim() || 'Not provided'}`,`Service: ${service}`,`Message: ${message.trim()}`];
  const url=new URL(`https://wa.me/${business.whatsapp}`);url.searchParams.set('text',lines.join('\n'));return url.href;
}
