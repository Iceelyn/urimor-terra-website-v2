/* ============================================================
   STAGE SEQUENCE — the five stages of a site, read sideways.

   The section pins and the track moves across as it is scrolled
   through. The rail counts the stages off and each drawing draws
   itself in once, as it reaches the middle.

   With no JS the viewport is an ordinary horizontal scroller with
   snap points. With reduced motion on, that is what it stays: no
   pinning, no scrubbing, every drawing already complete.
   ============================================================ */

import { gsap, ScrollTrigger, reduced } from './motion.js';

export function initStageSeq() {
  const root = document.querySelector('[data-stageseq]');
  if (!root) return;

  const viewport = root.querySelector('[data-seq-viewport]');
  const track = root.querySelector('[data-seq-track]');
  const slides = [...root.querySelectorAll('[data-seq-slide]')];
  const fill = root.querySelector('[data-seq-fill]');
  const now = root.querySelector('[data-seq-now]');
  const names = [...root.querySelectorAll('[data-seq-name]')];
  if (!viewport || !track || slides.length < 2) return;

  const pad = (n) => String(n).padStart(2, '0');

  /* Give every drawn path its own length so the dash animation is exact.

     The paths carry vector-effect: non-scaling-stroke, which makes the
     browser read stroke-dasharray in SCREEN pixels while getTotalLength()
     answers in viewBox units. Measuring one and setting the other turns
     the line into a row of dashes, so convert through the drawn scale and
     redo it whenever the layout changes. */
  const drawn = [...root.querySelectorAll('.sl-draw')];

  const measure = () => {
    drawn.forEach((p) => {
      if (typeof p.getTotalLength !== 'function') { p.style.setProperty('--len', '2000'); return; }
      const svg = p.ownerSVGElement;
      const box = svg && svg.viewBox && svg.viewBox.baseVal;
      const wide = box && box.width ? box.width : 0;
      const scale = wide ? svg.getBoundingClientRect().width / wide : 1;
      p.style.setProperty('--len', String(Math.ceil(p.getTotalLength() * (scale || 1))));
    });
  };

  measure();
  if (ScrollTrigger) ScrollTrigger.addEventListener('refresh', measure);
  else window.addEventListener('resize', measure);

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    if (now) now.textContent = pad(i + 1);
    names.forEach((el, n) => el.classList.toggle('is-active', n === i));
    slides.forEach((s, n) => { if (n <= i) s.classList.add('is-drawn'); });
  };

  if (reduced) {
    // Native scroller. Mark everything drawn and follow it with the rail.
    slides.forEach((s) => s.classList.add('is-drawn'));
    const onScroll = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      const p = max > 0 ? viewport.scrollLeft / max : 0;
      if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
      setActive(Math.round(p * (slides.length - 1)));
    };
    viewport.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return;
  }

  const mm = gsap.matchMedia();

  mm.add('(min-width: 901px)', () => {
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
    });

    const st = ScrollTrigger.create({
      animation: tween,
      trigger: root,
      start: 'top top',
      end: () => '+=' + (distance() + window.innerHeight * 0.6),
      pin: root.querySelector('[data-seq-pin]'),
      scrub: 0.4,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = self.progress;
        if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
        setActive(Math.min(slides.length - 1, Math.floor(p * slides.length * 0.999)));
      },
    });

    // The first drawing should be in place before anyone scrolls.
    setActive(0);

    return () => { st.kill(); tween.kill(); gsap.set(track, { clearProps: 'x' }); };
  });

  mm.add('(max-width: 900px)', () => {
    // Narrow screens keep the native scroller; pinning a short viewport
    // and stealing the scroll is worse than a swipe.
    viewport.style.overflowX = 'auto';
    viewport.style.scrollSnapType = 'x mandatory';

    const onScroll = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      const p = max > 0 ? viewport.scrollLeft / max : 0;
      if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
      setActive(Math.round(p * (slides.length - 1)));
    };

    viewport.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      viewport.removeEventListener('scroll', onScroll);
      viewport.style.overflowX = '';
      viewport.style.scrollSnapType = '';
    };
  });
}
