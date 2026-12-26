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

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    if (now) now.textContent = pad(i + 1);
    names.forEach((el, n) => el.classList.toggle('is-active', n === i));
  };

  /* The wipe is driven by what is on screen, not by which slide the rail
     calls active. In the pinned track two slides are visible at once, so
     tying the reveal to the active index alone left the neighbour sitting
     there fully clipped, which reads as a missing drawing. */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    slides.forEach((s) => io.observe(s));
  } else {
    slides.forEach((s) => s.classList.add('is-drawn'));
  }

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
