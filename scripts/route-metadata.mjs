import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {metadata,canonical} from '../src/lib/seo.js'
const base=await readFile('dist/index.html','utf8'),escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;')
for(const [page,[title,description]] of Object.entries(metadata)){
 let html=base.replace(/<title>[^<]*<\/title>/,`<title>${escape(title)}</title>`)
 for(const [attr,key,value] of [['name','description',description],['property','og:title',title],['property','og:description',description],['property','og:url',canonical(page)],['name','twitter:title',title],['name','twitter:description',description],['name','robots',page==='missing'?'noindex,follow':'index,follow']])html=html.replace(new RegExp(`<meta ${attr}="${key}" content="[^"]*"`),`<meta ${attr}="${key}" content="${escape(value)}"`)
 html=html.replace(/<link rel="canonical" href="[^"]*"/,`<link rel="canonical" href="${canonical(page)}"`)
 const folder=['home','missing'].includes(page)?'dist':`dist/${page}`;await mkdir(folder,{recursive:true});await writeFile(`${folder}/${page==='missing'?'404':'index'}.html`,html)
}
console.log('Wrote route-specific HTML metadata and the 404 document.')
