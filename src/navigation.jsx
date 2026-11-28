import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

let transition=commit=>commit()
export function installTransition(fn){transition=fn;return()=>{transition=commit=>commit()}}
const listen = fn => { window.addEventListener('ch:route',fn); return () => window.removeEventListener('ch:route',fn) }
function commit(to){
  if(to)history.pushState(null,'',to)
  flushSync(()=>window.dispatchEvent(new Event('ch:route')))
  window.scrollTo({top:0,behavior:'instant'})
  const h=document.querySelector('#main h1');h?.setAttribute('tabindex','-1');h?.focus({preventScroll:true})
}
export function bindHistory(){const back=()=>transition(()=>commit());const old=history.scrollRestoration;history.scrollRestoration='manual';addEventListener('popstate',back);return()=>{removeEventListener('popstate',back);history.scrollRestoration=old}}
export function useLocation() {
  const href = useSyncExternalStore(listen, () => location.href)
  return new URL(href)
}
export function useSearchParams() { return [useLocation().searchParams] }
export function navigate(to) {
  const url=new URL(to,location.href);if(url.origin!==location.origin)return
  transition(()=>commit(url.href===location.href?null:url.pathname+url.search+url.hash))
}
export function Link({to,onClick,children,...props}) {
  return <a {...props} href={to} onClick={e=>{
    onClick?.(e)
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||props.target==='_blank') return
    e.preventDefault();navigate(to)
  }}>{children}</a>
}
export function NavLink({to,end: _end,...props}) {
  const current=useLocation().pathname.replace(/\/$/,'')===to.replace(/\/$/,'')
  return <Link {...props} to={to} className={current?'active':undefined} aria-current={current?'page':undefined}/>
}
