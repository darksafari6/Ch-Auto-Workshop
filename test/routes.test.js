import test from 'node:test';
import assert from 'node:assert/strict';
import {routeData,resolveRoute,canonicalUrl} from '../src/routes.js';
import {whatsappUrl} from '../src/contact-message.js';
import {serviceDetails} from '../src/data/service-details.js';
import {services,serviceSlug} from '../src/data/services.js';

test('known routes normalize trailing slashes without matching unrelated paths',()=>{
  for(const path of ['/services','/about','/workshop','/contact'])assert.equal(resolveRoute(path),`${path}/`);
  assert.equal(resolveRoute('/services-extra/'),null);assert.equal(resolveRoute('/not-found/'),null);
  assert.equal(routeData(new URL('https://example.com/services/#brake-service')).hash,'#brake-service');
  assert.match(canonicalUrl('/about/'),/\/about\/$/);
});
test('every service has inspection and symptom copy',()=>{
  for(const [name] of services){const details=serviceDetails[serviceSlug(name)];assert.ok(details, name);assert.ok(details.inspect.length);assert.ok(details.signs.length);}
});
test('WhatsApp enquiry includes safely encoded user input',()=>{
  const url=new URL(whatsappUrl({name:'A & B',phone:'123',model:'Corolla',service:'Brake Service',message:'Noise? & warning light'}));
  assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/923016105452');
  assert.match(url.searchParams.get('text'),/Name: A & B/);assert.match(url.searchParams.get('text'),/Message: Noise\? & warning light/);
});
