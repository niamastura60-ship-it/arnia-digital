/* ------------------------------------------------------------------
   app.js : the story of the Modern Luxury invitation, scene by scene.
   Everything is moved by the guest's own scrolling.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  const { C, $, $$, t, names, date, reduced, clamp } = Card, root = document.documentElement;
  Card.extend({
    en: { heroLine: 'are getting married', together: 'Together with', programme: 'The day, hour by hour', contactsTitle: 'Ask us anything', cBride: 'The bride', cGroom: 'The groom', cWith: 'With their families', cPlace: 'On location at', cDate: 'One day only' },
    ms: { heroLine: 'akan melangsungkan perkahwinan', together: 'Bersama', programme: 'Hari kami, jam demi jam', contactsTitle: 'Ada soalan? Hubungi kami', cBride: 'Pengantin perempuan', cGroom: 'Pengantin lelaki', cWith: 'Bersama keluarga', cPlace: 'Bertempat di', cDate: 'Satu hari sahaja' }
  });
  history.scrollRestoration = 'manual'; window.scrollTo(0, 0);
  Card.bind(document); Card.music.attach($('#music')); Card.music.wake(); Card.contacts($('#people'));
  $('.big').setAttribute('aria-label', names.both); $('#yy').textContent = date.year.slice(2);
  const make = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

  /* story pages from config */
  Card.moments.forEach((m, i) => { const a = make('article', 'page', '<div class="sheet"><button type="button" class="ph"><img alt="" decoding="async"></button><div class="cap"><div><h3></h3></div><p><b></b> <span></span></p></div><i class="dim"></i></div>'), im = $('img', a); im.dataset.src = m.photo; im.alt = m.title || ''; $('h3', a).textContent = m.title || ''; $('p b', a).textContent = m.when || ''; $('p span', a).textContent = m.text || ''; $('.ph', a).setAttribute('aria-label', `${t('photo')} ${i + 1}`); $('.ph', a).addEventListener('click', () => Card.photo(i)); $('#story').append(a); });
  if (!Card.moments.length) $('#story').remove();

  /* programme frames from config */
  const pics = [].concat(C.images.programme || []);
  (C.schedule || []).forEach((x, i) => { const a = make('article', 'frame', '<div class="pic"><img alt="" decoding="async"></div><p class="when"></p><p class="what"></p><p class="extra"></p>'); const im = $('img', a); if (pics.length) im.dataset.src = pics[i % pics.length]; im.onerror = () => im.remove(); if (i >= pics.length) im.style.objectPosition = '70% 80%'; $('.when', a).textContent = Card.clock(x.time); $('.what', a).textContent = x.title; $('.extra', a).textContent = x.note || ''; $('#strip').append(a); });

  /* details for guests from config */
  (C.details || []).forEach(x => { const a = make('article', 'pane', `<div class="leaf">${Card.icon(x.icon)}<h3></h3><p></p>${(x.colours || []).length ? '<div class="dots" aria-hidden="true"></div>' : ''}<i class="shade"></i></div>`); $('h3', a).textContent = x.title || ''; $('p', a).textContent = x.text || ''; (x.colours || []).forEach(k => { const d = document.createElement('i'); d.style.background = k; $('.dots', a).append(d); }); $('#fold').append(a); });
  if (!(C.details || []).length) $('#details').remove();

  /* film credits from config */
  const row = (k, v) => { if (!v) return; const p = document.createElement('p'), s = document.createElement('strong'); p.append(t(k)); s.textContent = v; p.append(s); $('#credits').append(p); };
  const B = ['cBride', C.couple.brideFull || names.bride], M = ['cGroom', C.couple.groomFull || names.groom]; (C.couple.groomFirst ? [M, B] : [B, M]).forEach(r => row(...r));
  row('cWith', C.hosts); row('cPlace', (C.venue || {}).name); row('cDate', date.full);
  { const h = document.createElement('p'), e = document.createElement('p'); h.className = 'thanks'; h.textContent = (C.closing || {}).thanks || ''; e.className = 'end'; e.innerHTML = '<span></span>'; $('span', e).textContent = names.both; $('#credits').append(h, e); }

  /* rolling countdown: every digit is a strip that turns like an old station board */
  const roll = (el, v) => { const s = String(v).padStart(2, '0'); if (el.children.length !== s.length) { el.textContent = ''; [...s].forEach(() => { const i = document.createElement('i'); i.innerHTML = '0123456789'.split('').map(d => `<s>${d}</s>`).join(''); el.append(i); }); } [...s].forEach((d, i) => { el.children[i].style.transform = `translateY(-${d}em)`; }); el.setAttribute('role', 'img'); el.setAttribute('aria-label', s); };
  Card.countdown(v => { ['days', 'hours', 'minutes', 'seconds'].forEach(k => roll($(`[data-c=${k}]`), v[k])); const done = v.state !== 'before'; $('#count').style.display = done ? 'none' : ''; $('#count-done').hidden = !done; if (done) $('#count-done').textContent = t(v.state); });

  /* type that always fits the screen */
  function fit() {
    const H = innerHeight, W = root.clientWidth, wide = W >= 600 && W >= H;
    $$('.big > span').forEach(s => { s.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(s); const w = r.getBoundingClientRect().width; s.style.fontSize = Math.min(100 * W * (wide ? .30 : .90) / w, H * (wide ? .36 : W / H > .6 ? .128 : .195)) + 'px'; });
    $$('.cap h3').forEach(h => Card.fitLine(h, Math.min(wide ? W * .15 : W * .25, H * .22), 40)); Card.fitLine($('.end span'), Math.min(W * .2, 190), 40);
  }

  /* the names printed on the silk */
  function printNames(g, W, H, m) {
    const x0 = W * m.side, vw = W - 2 * x0, y0 = H * m.top, vh = H * m.vis; g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    if (vw > vh * 1.05) { const one = names.both; g.font = '600 100px "Bodoni Moda", Didot, serif'; const f = Math.min(100 * vw * .80 / g.measureText(one).width, vh * .34), y = y0 + vh * .52; g.textAlign = 'center'; g.font = `600 ${f}px "Bodoni Moda", Didot, serif`; g.fillText(one, W / 2, y); g.font = `600 ${f * .19}px "Instrument Sans", system-ui, sans-serif`; g.fillText(date.full, W / 2, y + f * .50); return; }
    const size = (txt, max, cap) => { g.font = `600 100px "Bodoni Moda", Didot, serif`; return Math.min(100 * max / g.measureText(txt).width, cap); };
    const big = '"Bodoni Moda", Didot, serif', a = size(names.first, vw * .86, vh * .22), b = size(names.second, vw * .64, vh * .22), y1 = y0 + vh * .14 + a * .62, y2 = y1 + Math.max(a, b) * .42 + b * .70;
    g.font = `600 ${a}px ${big}`; g.textAlign = 'left'; g.fillText(names.first, x0 + vw * .06, y1);
    g.font = `600 ${b}px ${big}`; g.textAlign = 'right'; g.fillText(names.second, x0 + vw * .94, y2);
    g.font = `italic 500 ${Math.min(b * .72, vw * .2)}px ${big}`; g.textAlign = 'left'; g.fillText('&', x0 + vw * .06, y2);
    const s = Math.min(size(date.full, 1e9, vh * .036), vw * .066); g.font = `600 ${s}px "Instrument Sans", system-ui, sans-serif`; g.textAlign = 'left'; g.fillText(date.full, x0 + vw * .06, y2 + s * 2.3);
  }

  let silk = null, engine = null; const cv = $('#silk'), set = (id, src, wait) => { const im = $(id); im.onerror = () => { im.style.visibility = 'hidden'; }; if (!src) im.style.visibility = 'hidden'; else if (wait) im.dataset.src = src; else im.src = src; };
  if (C.images.clouds) root.style.setProperty('--clouds', `url("${new URL(C.images.clouds, document.baseURI).href}")`); set('#arch', C.images.arch); set('#couple', C.images.couple); set('#venue-img', C.images.venue, true);
  const fonts = document.fonts ? Promise.race([Promise.all(['600 40px "Bodoni Moda"', 'italic 500 40px "Bodoni Moda"', '600 20px "Instrument Sans"', '500 20px "Instrument Sans"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 4000))]) : Promise.resolve();
  Promise.all([Card.load({ arch: C.images.arch, couple: C.images.couple }, f => { $('#bar').style.transform = `scaleX(${f})`; }, 9000), fonts]).then(() => { Card.later();
    if (reduced) root.classList.add('still'); else { try { silk = window.Silk(cv); } catch (e) { silk = null; } if (!silk) root.classList.add('no-webgl'); }
    fit(); story(); if (silk) hangSilk(); window.__card = { opened: 2 }; window.__silk = silk; Card.cue(); gsap.to('#veil', { autoAlpha: 0, duration: .45, delay: .05, onComplete: () => $('#veil').remove() });
  });

  /* ---------- the silk lifts while you scroll away from the top, and comes down again for the credits ---------- */
  function hangSilk() {
    let on = true, end = false; const face = () => (end ? null : printNames), run = v => { if (v === on) return; on = v; cv.style.visibility = v ? 'visible' : 'hidden'; v ? engine.start() : engine.stop(); };
    silk.reset(printNames); engine = Card.loop((time, dt) => silk.frame(dt)); engine.onQuality = q => { silk.quality = q; }; silk.onAway = () => run(false);
    const place = () => { const y = window.scrollY, H = innerHeight, last = $('#closing').getBoundingClientRect().top, low = last < H * 2.2; if (low !== end) { end = low; silk.print(face()); } const v = end ? 1 - clamp((H * 1.42 - last) / (H * .72), 0, 1) : y / (H * .84); if (v < 1) run(true); silk.lift(v); };
    window.addEventListener('scroll', place, { passive: true }); place();
    let w = innerWidth; window.addEventListener('resize', () => { if (Math.abs(innerWidth - w) < 2) return; w = innerWidth; silk.resize(face()); place(); });
    /* the cloth answers a fingertip or the mouse */
    let lx = 0, ly = 0; const feel = (x, y) => { silk.point(x, y, lx ? x - lx : 0, ly ? y - ly : 0); lx = x; ly = y; }, off = () => { lx = ly = 0; silk.point(null); };
    window.addEventListener('pointermove', e => { if (on && e.pointerType === 'mouse') feel(e.clientX, e.clientY); }, { passive: true }); window.addEventListener('touchmove', e => { if (on) feel(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true }); ['touchend', 'touchcancel'].forEach(n => window.addEventListener(n, off, { passive: true }));
  }

  /* ---------- scroll story ---------- */
  function story() {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    const strip = $('#strip'), far = () => Math.max(0, strip.scrollWidth - root.clientWidth), setRun = () => $('#programme').style.setProperty('--run', far() + 'px'); setRun();
    const words = (() => { const el = $('#words'), w = el.textContent.trim().split(/\s+/); el.textContent = ''; return w.map(x => { const s = document.createElement('span'); s.textContent = x; el.append(s, ' '); return s; }); })();
    { let w = innerWidth; window.addEventListener('resize', () => { if (Math.abs(w - innerWidth) < 2) return; w = innerWidth; fit(); setRun(); ScrollTrigger.refresh(); }); }
    window.addEventListener('load', () => { setRun(); ScrollTrigger.refresh(); });
    if (reduced) return;
    const scrub = (trigger, start, end, x) => Object.assign({ trigger, start, end, scrub: true }, x), live = { invalidateOnRefresh: true };

    /* 1: behind the silk, the arch. Then through the arch, to the two of them. Times are in screens of scrolling */
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrub('#cover', 'top top', 'bottom bottom') })
      .fromTo('.arch', { xPercent: -50, x: 0, scale: 1.2 }, { scale: 1, transformOrigin: '50% 72%', duration: .9, ease: 'power1.out' }, 0).fromTo('.big .w1', { yPercent: 55 }, { yPercent: 0, duration: .9, ease: 'power1.out' }, 0).fromTo('.big .w2', { yPercent: 90 }, { yPercent: 0, duration: .9, ease: 'power1.out' }, 0)
      .to('.arch', { scale: 2.5, duration: .85, ease: 'power1.in' }, .98).to('.big', { yPercent: -36, scale: 1.08, duration: .85 }, .98).to('.c1', { xPercent: -18, yPercent: -12, duration: 1.8 }, 0).to('.c2', { xPercent: 22, yPercent: -24, duration: 1.8 }, 0).to('.hero-foot', { yPercent: 105, duration: .2, ease: 'power1.in' }, 1)
      .to('.flash', { opacity: 1, duration: .38, ease: 'power2.in' }, 1.42)
      .fromTo('.pair', { autoAlpha: 0 }, { autoAlpha: 1, duration: .16 }, 1.78).fromTo('.shot img', { scale: 1.42 }, { scale: 1, duration: .62, ease: 'power2.out' }, 1.78).fromTo('.who', { yPercent: 100 }, { yPercent: 0, duration: .36, ease: 'power2.out' }, 1.98).to({}, { duration: .1 }, 2.4);

    /* 2: ink */
    $('#words').classList.add('pale'); gsap.to(words, { opacity: 1, duration: .5, stagger: .1, ease: 'none', scrollTrigger: scrub('#words', 'top 88%', 'bottom 56%') });

    /* 3: pages. Each one slides over the last, which leans back */
    const pages = $$('.page'); pages.forEach((p, i) => {
      gsap.fromTo($('.ph img', p), { scale: 1.3, yPercent: 5 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: scrub(p, 'top bottom', 'top top') }); gsap.fromTo($('h3', p), { xPercent: i % 2 ? 40 : -40, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'power2.out', scrollTrigger: scrub(p, 'top 62%', 'top 4%') });
      const next = pages[i + 1]; if (next) gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrub(next, 'top bottom', 'top top', live) }).fromTo($('.sheet', p), { rotateX: 0, scale: 1, y: 0 }, { rotateX: 9, scale: .86, y: () => -innerHeight * .05, transformOrigin: '50% 0%' }, 0).fromTo($('.dim', p), { opacity: 0 }, { opacity: .5 }, 0);
    });

    /* 4: the date, in numbers as tall as they can be */
    $$('.numbers span').forEach((s, i) => { const k = i % 2 ? 1 : -1; gsap.fromTo(s, { x: () => k * innerWidth * .8, rotateY: k * -50 }, { x: 0, rotateY: 0, ease: 'power2.out', scrollTrigger: scrub(s, 'top 104%', 'top 52%', live) }); });
    $$('.date-text > *').forEach(e => gsap.fromTo(e, { opacity: 0, y: 46 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: scrub(e, 'top 100%', 'top 78%') }));

    /* 5: film strip, one pixel sideways for every pixel you scroll. A sideways swipe works too */
    gsap.to(strip, { x: () => -far(), ease: 'none', scrollTrigger: scrub('#programme', 'top top', 'bottom bottom', live) }); gsap.to('.frame .pic img', { xPercent: -22, ease: 'none', scrollTrigger: scrub('#programme', 'top top', 'bottom bottom', live) }); Card.sideways($('#programme .hold'));

    /* 6: the place, with the sun moving over the wall */
    gsap.fromTo('#venue-img', { yPercent: -14, scale: 1.12 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: scrub('.venue .pic', 'top bottom', 'bottom top') }); gsap.fromTo('.blade', { xPercent: -46 }, { xPercent: 42, ease: 'none', scrollTrigger: scrub('.venue .pic', 'top bottom', 'bottom top') });
    $$('.venue-text > *').forEach(e => gsap.fromTo(e, { opacity: 0, x: -60 }, { opacity: 1, x: 0, ease: 'power2.out', scrollTrigger: scrub(e, 'top 100%', 'top 80%') }));

    /* 7: details, one long folded sheet. Each part opens from its crease and folds away behind you */
    $$('.pane').forEach((p, i) => { const leaf = $('.leaf', p), shade = $('.shade', p);
      gsap.fromTo(leaf, { rotateX: -78, transformPerspective: 1200 }, { rotateX: 0, ease: 'power1.out', scrollTrigger: scrub(p, 'top 100%', 'top 50%') }); gsap.fromTo(shade, { opacity: .55 }, { opacity: 0, ease: 'none', scrollTrigger: scrub(p, 'top 100%', 'top 56%') });
      gsap.fromTo(p, { rotateX: 0, transformPerspective: 1200 }, { rotateX: 72, ease: 'power1.in', scrollTrigger: scrub(p, 'bottom 36%', 'bottom -4%') });
      gsap.fromTo($('h3', p), { x: () => (i % 2 ? 1 : -1) * innerWidth * .3 }, { x: 0, ease: 'power2.out', scrollTrigger: scrub(p, 'top 92%', 'top 46%', live) });
    });

    /* 8: people, then the credits */
    $$('.contacts h2,.person').forEach((e, i) => gsap.fromTo(e, { opacity: 0, x: i % 2 ? 70 : -70 }, { opacity: 1, x: 0, ease: 'power2.out', scrollTrigger: scrub(e, 'top 100%', 'top 72%') }));
    gsap.fromTo('.end', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: scrub('.end', 'top 100%', 'top 62%') });
  }
})();
