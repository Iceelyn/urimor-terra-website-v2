/* ============================================================
   STAGE SEQUENCE — the five stages of a site.

   With WebGL, the section holds still while it is scrolled through and
   one particle scene (sitescene.js) re-forms from stage to stage, with
   that stage's words beside it. Scroll, the arrow and the stage names
   all move the same thing: the page's own scroll position.

   Without WebGL or JS, or with reduced motion on, it is an ordinary
   sideways scroller of the design system's five drawings.
   ============================================================ */

import { reduced } from './motion.js';
import { createSiteScene } from './sitescene.js';

/* Between two stages the scene rests, changes, then rests again, so most
   scroll positions show a finished drawing rather than a half-made one. */
const REST = 0.28;
const settle = (t) => {
  const i = Math.floor(t), f = Math.min(1, Math.max(0, (t - i - REST) / (1 - 2 * REST)));
  return i + f * f * (3 - 2 * f);
};

export function initStageSeq() {
  const root = document.querySelector('[data-stageseq]');
  if (!root) return;

  const slides = [...root.querySelectorAll('[data-seq-slide]')];
  const goes = [...root.querySelectorAll('[data-seq-go]')];
  const now = root.querySelector('[data-seq-now]');
  const next = root.querySelector('[data-seq-next]');
  const viewport = root.querySelector('[data-seq-viewport]');
  const last = slides.length - 1;

  let active = -1;
  const show = (t) => {
    goes.forEach((b, n) => b.style.setProperty('--fill', Math.min(1, Math.max(0, t - n + 1)).toFixed(3)));
    const i = Math.round(t);
    if (i === active) return;
    active = i;
    now.textContent = String(i + 1).padStart(2, '0');
    slides.forEach((s, n) => { s.classList.toggle('is-active', n === i); s.classList.toggle('is-past', n < i); });
    goes.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    next.disabled = i === last;
  };

  const scene = reduced ? null : createSiteScene(root.querySelector('[data-seq-stage]'));
  let go;

  if (scene) {
    root.classList.add('has-scene');
    /* The words are all on screen at once now, so there is nothing to
       scroll sideways and no reason to stop at it with the keyboard. */
    viewport.removeAttribute('tabindex');

    const range = () => root.offsetHeight - window.innerHeight;
    const top = () => root.getBoundingClientRect().top;
    const onScroll = () => {
      const t = Math.min(1, Math.max(0, -top() / Math.max(1, range()))) * last;
      scene.to(settle(t));
      show(t);
    };
    go = (i) => window.scrollTo({ top: window.scrollY + top() + (range() * i) / last, behavior: 'smooth' });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  } else {
    const onScroll = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      show(max > 0 ? (viewport.scrollLeft / max) * last : 0);
    };
    go = (i) => viewport.scrollTo({
      left: ((viewport.scrollWidth - viewport.clientWidth) * i) / last, behavior: reduced ? 'auto' : 'smooth',
    });
    viewport.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  goes.forEach((b, i) => b.addEventListener('click', () => go(i)));
  next.addEventListener('click', () => go(Math.min(last, active + 1)));
}
