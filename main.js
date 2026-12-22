(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const gsap = window.gsap;
  const animate = gsap && !still;

  /* Split the name into letters */
  let n = 0;
  $$('[data-split]').forEach(line => {
    line.innerHTML = [...line.textContent].map((c, i) => `<span class="ch" style="--i:${i}" aria-hidden="true">${c}</span>`).join('');
  });

  /* Loading screen, then cinematic intro */
  const loader = $('#loader'), bar = $('.loader-bar i'), pct = $('#pct');
  const timer = setInterval(() => {
    n = Math.min(n + 7, 100);
    bar.style.width = n + '%'; pct.textContent = n;
    if (n === 100) { clearInterval(timer); loader.classList.add('done'); intro(); }
  }, still ? 5 : 60);

  function intro() {
    if (!animate) return;
    gsap.from('h1 .ch', { yPercent: 110, rotateX: -90, opacity: 0, duration: 1, stagger: 0.04, ease: 'power4.out', delay: 0.25 });
    gsap.from('.eyebrow, .role, .hero .lead, .hero .actions', { y: 30, opacity: 0, duration: 0.9, stagger: 0.12, delay: 0.7, ease: 'power3.out' });
    gsap.from('.float-card, .badge', { y: 90, opacity: 0, scale: 0.85, duration: 1.3, stagger: 0.15, delay: 0.35, ease: 'expo.out', clearProps: 'opacity' });
  }

  /* Scroll reveals and parallax */
  if (animate && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    $$('.reveal').forEach(el => gsap.from(el, {
      y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'all',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    }));
    gsap.to('.hero-stage', { y: 90, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.about-photos .p2', { y: -50, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* Typed identity line */
  const roles = ['Electronics & Technology Enthusiast', 'Creative Developer', 'Content Creator'];
  if (!still) {
    const out = $('#typed'); let r = 0, c = roles[0].length, del = true;
    (function type() {
      c += del ? -1 : 1;
      out.textContent = roles[r].slice(0, c);
      let wait = del ? 30 : 65;
      if (!del && c === roles[r].length) { del = true; wait = 1900; }
      else if (del && c === 0) { del = false; r = (r + 1) % roles.length; }
      setTimeout(type, wait);
    })();
  }

  /* Mouse light, card tilt, magnetic buttons, hero depth (mouse devices only) */
  if (fine && !still) {
    const glow = $('#glow');
    addEventListener('pointermove', e => {
      glow.style.opacity = 1;
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      if (scrollY < innerHeight) $$('[data-depth]').forEach(el => {
        const d = +el.dataset.depth;
        el.style.transform = `translate3d(${x * d}px, ${y * d}px, 0) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
      });
    }, { passive: true });
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
      });
      card.addEventListener('pointerleave', () => card.style.transform = '');
    });
    $$('.magnetic:not(.tilt):not(.big-play)').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const b = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.15}px, ${(e.clientY - b.top - b.height / 2) * 0.25}px)`;
      });
      btn.addEventListener('pointerleave', () => btn.style.transform = '');
    });
  }

  /* Videos download and play only while on screen */
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
    }), { threshold: 0.25 });
    $$('video[data-preview]').forEach(v => io.observe(v));
  }

  /* Navigation */
  const menu = $('#menu'), burger = $('#burger');
  const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    setMenu(false);
    const wipe = $('#wipe'); wipe.classList.remove('run'); void wipe.offsetWidth; wipe.classList.add('run');
  }));
  const sections = $$('main > section');
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
    let current = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.45) current = s.id; });
    $$('#menu a').forEach(a => a.classList.toggle('active', a.hash === '#' + current));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Project filters */
  $$('.filters button').forEach(btn => btn.addEventListener('click', () => {
    $$('.filters button').forEach(b => b.classList.toggle('active', b === btn));
    const f = btn.dataset.filter;
    $$('.project').forEach(p => p.classList.toggle('hide', f !== 'all' && !p.dataset.cat.split(' ').includes(f)));
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }));

  /* Full-screen viewer for gallery and projects */
  const box = $('#lightbox'), media = $('#lbMedia'), shots = $$('.shot');
  let index = -1, opener = null;
  function show(type, src, title, detail) {
    media.innerHTML = '';
    const el = document.createElement(type === 'img' ? 'img' : 'video');
    el.src = src;
    if (type === 'img') el.alt = title;
    else { el.poster = src.replace('videos/', 'posters/').replace('.mp4', '.jpg'); el.controls = true; el.playsInline = true; el.autoplay = true; }
    media.appendChild(el);
    $('#lbTitle').textContent = title; $('#lbDetail').textContent = detail || '';
  }
  function open(from) {
    opener = from; box.hidden = false; document.body.style.overflow = 'hidden';
    $$('video[data-preview]').forEach(v => v.pause());
    $('.lb-prev').hidden = $('.lb-next').hidden = index < 0;
    $('.lb-close').focus();
  }
  function close() {
    box.hidden = true; media.innerHTML = ''; document.body.style.overflow = '';
    if (opener) opener.focus();
  }
  function showShot(i) {
    index = (i + shots.length) % shots.length;
    const d = shots[index].dataset;
    show(d.type, d.src, d.cap);
  }
  shots.forEach((s, i) => {
    const go = () => { showShot(i); open(s); };
    s.addEventListener('click', go);
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  $$('[data-project]').forEach(b => b.addEventListener('click', () => {
    index = -1; show('video', b.dataset.video, b.dataset.title, b.dataset.detail); open(b);
  }));
  $('.lb-close').addEventListener('click', close);
  $('.lb-prev').addEventListener('click', () => showShot(index - 1));
  $('.lb-next').addEventListener('click', () => showShot(index + 1));
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (index >= 0 && e.key === 'ArrowLeft') showShot(index - 1);
    if (index >= 0 && e.key === 'ArrowRight') showShot(index + 1);
  });

  /* YouTube: the channel's own uploads playlist, loaded on click */
  $('#loadPlayer').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=UUrWf4qqAJfw3AjlWX7fHpRQ&autoplay=1';
    f.title = 'Latest uploads from Archit Srivastava';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    $('#player').replaceChildren(f);
  });

  $('#year').textContent = new Date().getFullYear();
})();
