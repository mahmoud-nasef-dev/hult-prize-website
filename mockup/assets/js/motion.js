/* ============================================================
   طبقة الموشن — EF Hult Prize
   ============================================================
   إضافية بالكامل: بتضيف حركة سلسة فوق الموقع زي ما هو
   من غير ما تعدّل أي سلوك أو تصميم موجود.
   بتتعطل تلقائيًا مع prefers-reduced-motion.
   ============================================================ */
(() => {
  'use strict';

  /* الحركة شغالة دايمًا للكل (قرار صاحب الموقع) — مفيش زر ولا إعداد */

  const init = () => {
  const doc = document.documentElement;
  const body = document.body;
  doc.classList.add('m-motion');

  /* ---------- 1) شريط تقدم القراءة + رفع ظل الهيدر + براللاكس الهيرو ---------- */
  const bar = document.createElement('div');
  bar.className = 'm-progress';
  bar.setAttribute('aria-hidden', 'true');
  body.appendChild(bar);

  const header = document.querySelector('.site-header');
  const heroBack = document.querySelector('.hero .back');
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = doc.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
      if (header) header.classList.toggle('m-scrolled', scrollY > 10);
      if (heroBack && scrollY < innerHeight * 1.25) {
        heroBack.style.setProperty('--m-par', (scrollY * 0.1).toFixed(1) + 'px');
      }
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- 2) هالات ضوء بتتنفس في الهيرو ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    const orbs = document.createElement('div');
    orbs.className = 'm-orbs';
    orbs.setAttribute('aria-hidden', 'true');
    orbs.innerHTML = '<i class="m-orb m-orb-a"></i><i class="m-orb m-orb-b"></i>';
    hero.prepend(orbs);
  }

  /* ---------- 3) ظهور تدريجي عند التمرير مع تدرّج زمني داخل المجموعات ---------- */
  if (!('IntersectionObserver' in window)) return;
  // Observe the content inside each section so that long sections reveal in stages.
  const targets = document.querySelectorAll([
    '.hero-copy', '.about-story', '.about-portrait', '.about-work > div',
    '.campus-seal', '.about-campus > div', '.hero-intro', '.pitch-poster',
    '.route-photo', '.routes > h2', '.event-copy', '.event-photo', '.steps > h2',
    '.steps li', '.participation h2', '#entry-facts > div', '.step',
    '.faq-photo', '.faq-list > details', '#comp-faq > details',
    '.page-head', '.events-opening figure', '.comp-film', '.detail-sec > .card', '.card-list > a',
    '.department', '.voices-heading', '.voices-row', '.footer-community', '.footer-nav'
  ].join(','));
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('m-in', isIntersecting);
    }
  }, { rootMargin: '0px', threshold: 0 });

  targets.forEach(el => {
    const bounds = el.getBoundingClientRect();
    const visible = bounds.top < innerHeight && bounds.bottom > 0;
    el.classList.add('m-reveal');
    el.classList.toggle('m-in', visible);
    if (el.matches('.route-photo, .department, .voices-row, .step, .card-list > a')) {
      const index = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty('--m-d', (index % 2) * 90 + 'ms');
    }
    observer.observe(el);
  });

  /* ---------- 4) إحساس الحياة: لمعة تتابع الماوس + جاذبية مغناطيسية + أيقونات ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {

    /* 4-أ) لمعة بتتابع الماوس على الكروت */
    document.querySelectorAll('.card, .department, .route-photo').forEach(el => {
      el.classList.add('m-spot');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      }, { passive: true });
    });

    /* 4-ب) جاذبية مغناطيسية: الزر بيميل ورا الماوس ويرجع بنعومة (lerp في rAF) */
    const magnets = [...document.querySelectorAll(
      '.stage .actions a, .about-action, #comp-action a, .hero-controls .hero-arrow, .mini-btn'
    )].filter(el => !el.disabled && !el.dataset.mMag);
    const states = new Map();
    let rafId = null;
    const tick = () => {
      let active = false;
      states.forEach((s, el) => {
        s.x += (s.tx - s.x) * .18;
        s.y += (s.ty - s.y) * .18;
        if (Math.abs(s.tx - s.x) > .08 || Math.abs(s.ty - s.y) > .08) {
          el.style.translate = s.x.toFixed(2) + 'px ' + s.y.toFixed(2) + 'px';
          active = true;
        } else if (s.x || s.y) {
          el.style.translate = '0px 0px';
          s.x = s.y = 0;
        }
      });
      rafId = active ? requestAnimationFrame(tick) : null;
    };
    const wake = () => { if (rafId === null) rafId = requestAnimationFrame(tick); };
    magnets.forEach(el => {
      el.dataset.mMag = '1';
      states.set(el, { x: 0, y: 0, tx: 0, ty: 0 });
      el.addEventListener('pointermove', e => {
        const s = states.get(el), r = el.getBoundingClientRect();
        s.tx = ((e.clientX - r.left) / r.width - .5) * 12;
        s.ty = ((e.clientY - r.top) / r.height - .5) * 9;
        wake();
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        const s = states.get(el);
        s.tx = 0; s.ty = 0;
        wake();
      });
    });

    /* 4-ج) لف الإيموجي اللي في ميتا الفعاليات بـ span.ico
       عشان تنبض مع هوفر الكارت (اللي في .notice لفها بفعل) */
    const EMOJI = /^([\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{1F300}-\u{1FAFF}][\u{FE0F}\u{200D}]*)/u;
    document.querySelectorAll('.meta').forEach(el => {
      const first = el.firstChild;
      if (!first || first.nodeType !== 3 || el.querySelector('.ico')) return;
      const match = first.textContent.match(EMOJI);
      if (!match) return;
      const span = document.createElement('span');
      span.className = 'ico';
      span.textContent = match[1];
      first.textContent = first.textContent.slice(match[1].length);
      el.prepend(span);
    });
  }
  };

  /* ---------- 6) غلاف الفيديو: أول تشغيل بيخفي الغلاف ويفتح الكنترولز ---------- */
  const filmCover = document.getElementById('film-cover');
  const filmVideo = document.getElementById('film-video');
  if (filmCover && filmVideo) {
    filmVideo.controls = false;
    filmCover.querySelector('.film-cover-play')?.addEventListener('click', () => {
      filmVideo.controls = true;
      filmCover.hidden = true;
      filmVideo.focus();
      filmVideo.play().catch(() => { filmVideo.controls = true; });
    });
    filmVideo.addEventListener('play', () => { filmCover.hidden = true; filmVideo.controls = true; });
  }

  /* site.js بيرندر المحتوى على DOMContentLoaded —
     فبنستنى بعد الرندر عشان النظام يشوف كل العناصر
     (وقت الـdefer بيكون readyState = interactive، فبنستنى الحدث نفسه) */
  if (document.readyState === 'complete') {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  }
})();
