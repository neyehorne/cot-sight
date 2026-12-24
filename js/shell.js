/* Фокус у вікнах і підказки для кнопок. */
(() => {
const D = document;
const shown = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

let kb = false;
D.addEventListener('keydown', () => { kb = true; }, true);
D.addEventListener('pointerdown', () => { kb = false; }, true);

const LAYERS = '.ct-gs';
const BRANCH = '#pop';
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable=true]';
const zOf = el => +getComputedStyle(el.closest(LAYERS) || el).zIndex || 0;
const topModal = () => [...D.querySelectorAll('[aria-modal=true]')].filter(shown).sort((a, b) => zOf(a) - zOf(b)).pop();
function cycle(box, back) {
  const f = [...box.querySelectorAll(FOCUSABLE)].filter(e => e.tabIndex >= 0 && shown(e)), a = D.activeElement;
  if (!f.length) { box.tabIndex = -1; box.focus(); return true; }
  const edge = back ? f[0] : f[f.length - 1];
  if (box.contains(a) && a !== box && a !== edge) return false;
  if (a === box && !back) { f[0].focus(); return true; }
  (back ? f[f.length - 1] : f[0]).focus();
  return true;
}
D.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const a = D.activeElement;
  if (a?.isContentEditable || a?.closest(BRANCH)) return;
  const m = topModal();
  if (m && cycle(m, e.shiftKey)) e.preventDefault();
});
const TIP = 'button[title],a[title],[role=button][title]', WAIT = 450, WARM = 300;
let tip = null, timer = 0, closedAt = 0;
function tipHide() {
  clearTimeout(timer);
  if (!tip) return;
  if (tip._title && !tip._for.title) tip._for.title = tip._title;
  tip.remove(); tip = null; closedAt = Date.now();
}
function tipShow(b) {
  tipHide();
  const text = b.dataset.tip || b.title;
  if (!text || !b.isConnected || b.getAttribute('aria-expanded') === 'true' && b.hasAttribute('aria-haspopup')) return;
  const t = D.createElement('div');
  t.className = 'etip'; t.setAttribute('role', 'tooltip'); t.textContent = text; t._for = b;
  if (!b.dataset.tip) { t._title = text; if (!b.hasAttribute('aria-label') && !b.textContent.trim()) b.setAttribute('aria-label', text); b.removeAttribute('title'); }
  D.body.append(t);
  const r = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, y = r.top - h - 8;
  t.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px';
  t.style.top = (y < 8 ? r.bottom + 8 : y) + 'px';
  tip = t;
}
D.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return;
  const b = e.target.closest?.(TIP) || (tip?._for.contains(e.target) ? tip._for : null);
  if (tip && tip._for === b) return;
  const warm = tip || Date.now() - closedAt < WARM;
  tipHide();
  if (b) timer = setTimeout(tipShow, warm ? 0 : WAIT, b);
});
D.addEventListener('focusin', e => { const b = e.target.closest?.(TIP); if (kb && b === e.target) tipShow(b); });
['pointerdown', 'focusout', 'scroll'].forEach(t => D.addEventListener(t, tipHide, true));
D.addEventListener('click', tipHide);
D.addEventListener('keydown', e => { if (e.key === 'Escape') tipHide(); }, true);

Object.assign(window.UI, { byKeyboard: () => kb, cycle });
})();
