/* ============================================================
   MOTION — shared helpers.

   The system allows one piece of signature motion: the blue row lights
   up once, front to back, over 800ms, and nothing loops. Everything
   here either respects that or is a plain entrance that the reduced
   motion setting turns off.
   ============================================================ */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, ScrollTrigger };

/* Wrap each word in a span so a headline can rise line by line. Classes on
   ancestors are copied onto each word, so inline accents survive. */
export function splitLines(el) {
  if (!el || el.dataset.split === 'done') return [];
  el.dataset.split = 'done';

  const words = [];
  const walk = (node, classes) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); continue; }
          const w = document.createElement('span');
          w.className = ['u-word', ...classes].join(' ');
          w.style.display = 'inline-block';
          w.textContent = part;
          frag.appendChild(w);
          words.push(w);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        walk(child, [...classes, ...child.classList]);
      }
    }
  };
  walk(el, []);

  // Measure every word BEFORE touching the DOM. Moving words as we go
  // reflows the rest, and every later offsetLeft would be read in the new
  // layout rather than the original one.
  const lefts = words.map((w) => w.offsetLeft);

  // Group by the left edge: a new line is where text runs back to the left.
  const groups = [];
  let lastLeft = Infinity;
  words.forEach((w, i) => {
    if (lefts[i] <= lastLeft) groups.push([]);
    lastLeft = lefts[i];
    groups[groups.length - 1].push(w);
  });

  const lines = [];
  for (const group of groups) {
    const box = document.createElement('span');
    box.className = 'u-line';
    box.style.display = 'block';
    box.style.overflow = 'hidden';
    const inner = document.createElement('span');
    inner.className = 'u-line__in';
    inner.style.display = 'block';
    box.appendChild(inner);
    group[0].before(box);
    for (const w of group) {
      const next = w.nextSibling;
      inner.appendChild(w);
      if (next && next.nodeType === 3) inner.appendChild(next);
    }
    lines.push(inner);
  }
  return lines;
}

/* Plain entrance for anything marked data-reveal. */
export function initReveals() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const delay = Number(e.target.dataset.reveal) || 0;
      setTimeout(() => e.target.classList.add('is-in'), delay);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

  items.forEach((el) => io.observe(el));
}

/* Count a figure up to its value, once. */
export function initCounters() {
  const items = document.querySelectorAll('[data-count]');
  if (!items.length) return;

  items.forEach((el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const suffix = el.dataset.countSuffix || '';
    if (reduced || !('IntersectionObserver' in window)) {
      el.textContent = target + suffix;
      return;
    }
    el.textContent = '0' + suffix;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const o = { v: 0 };
      gsap.to(o, {
        v: target,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(o.v) + suffix; },
      });
    }, { threshold: 0.5 });
    io.observe(el);
  });
}

/* The one signature move: the blue row runs once, front to back. */
export function initRun() {
  const bars = document.querySelectorAll('[data-run]');
  if (!bars.length) return;

  bars.forEach((bar) => {
    if (reduced) { bar.style.transform = 'scaleX(1)'; return; }
    if (!('IntersectionObserver' in window)) { bar.style.transform = 'scaleX(1)'; return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      gsap.to(bar, { scaleX: 1, duration: 0.8, ease: 'power2.inOut' });
    }, { threshold: 0.2 });
    io.observe(bar);
  });
}
