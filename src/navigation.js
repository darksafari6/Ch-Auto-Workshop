export function navigate(path) {
  window.dispatchEvent(new CustomEvent('ch:navigate', { detail: path }));
}

export function shouldHandleLink(event, anchor, currentOrigin = window.location.origin) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (!anchor || anchor.hasAttribute('download') || anchor.target && anchor.target !== '_self' || anchor.dataset.noRouter !== undefined) return false;
  try { const url=new URL(anchor.href,window.location.href); return url.origin === currentOrigin && (url.protocol === 'https:' || url.protocol === 'http:'); }
  catch { return false; }
}
