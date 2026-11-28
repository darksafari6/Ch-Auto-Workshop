import { useEffect, useRef } from 'react';
import { Link } from '../navigation.jsx';
import { ArrowUpRight, Check, X } from 'lucide-react';
export function Modal({ title, children, close, wide = false }) {
    const ref = useRef(null);
    useEffect(() => { const dialog = ref.current; dialog?.showModal(); const before = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = before; dialog?.close(); }; }, []);
    return <dialog ref={ref} className={`modal ${wide ? 'wide-modal' : ''}`} aria-label={title} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === ref.current) {
        const r = ref.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            close();
    } }}><button className="close-modal" aria-label="Close dialog" onClick={close}><X size={19}/></button>{children}</dialog>;
}
export function ServiceDialog({ service: s, close }) { return <Modal title={s.name} close={close}><div className="detail-photo"><img src={`/images/${s.image}.webp`} alt={s.label}/><span className="photo-label">Service dossier</span></div><div className="dialog-content"><div className="eyebrow">CH AUTO / {s.label}</div><h2>{s.name}</h2><p>{s.detail}</p><h3>What we check</h3><ul className="checklist">{s.checks.map(c => <li key={c}><Check size={16}/>{c}</li>)}</ul><Link onClick={close} className="btn dark" to={`/contact/?service=${s.id}`}>Request this service<ArrowUpRight size={17}/></Link></div></Modal>; }
