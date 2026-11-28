import {business} from './site.config.js';
export const routeMeta={
  '/':{title:'CH Auto Workshop | Sahiwal',description:'Chaudhry Auto Workshop in Sahiwal: diagnostic-first automotive maintenance, engine, brake, battery and suspension services.'},
  '/services/':{title:'Services | CH Auto Workshop',description:'Explore eight automotive services at CH Auto Workshop in Sahiwal, from engine diagnostics to brakes and maintenance.'},
  '/about/':{title:'About | CH Auto Workshop',description:'Learn about CH Auto Workshop’s diagnostic-first approach, clear explanations and local roots in Sahiwal.'},
  '/workshop/':{title:'Workshop | CH Auto Workshop',description:'Explore the CH Auto Workshop service process, workshop gallery and road-ready checks in Sahiwal.'},
  '/contact/':{title:'Contact | CH Auto Workshop',description:'Contact CH Auto Workshop in Sahiwal. Call 0301-6105452 or prepare a service enquiry.'},
};
export function normalizePath(path) { if(path==='/')return '/'; return path.replace(/\/+$/,'')+'/'; }
export function resolveRoute(path) {const normalized=normalizePath(path);return Object.hasOwn(routeMeta,normalized)?normalized:null;}
export function routeData(url) {const path=resolveRoute(url.pathname);return {path,pathname:url.pathname,search:url.search,hash:url.hash,meta:routeMeta[path] || {title:'Page not found | CH Auto Workshop',description:'This page could not be found. Explore CH Auto Workshop services or contact the workshop.'}};}
export function canonicalUrl(path) {return business.origin+(path || '/');}
