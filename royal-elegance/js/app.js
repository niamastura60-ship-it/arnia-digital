/* ------------------------------------------------------------------
   app.js : the story of the Royal Elegance invitation, one long walk.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  const { C, $, $$, t, names, reduced, clamp } = Card, root = document.documentElement, NS = 'http://www.w3.org/2000/svg';
  Card.extend({
    en: { cordially: 'request the pleasure of your company at their wedding', namesLead: 'The marriage of', together: 'Together with', programme: 'Order of the day', storyTitle: 'Our story', detailsTitle: 'Good to know', contactsTitle: 'Ask our families' },
    ms: { cordially: 'dengan sukacitanya menjemput anda ke majlis perkahwinan kami', namesLead: 'Majlis perkahwinan', together: 'Bersama', programme: 'Atur cara majlis', storyTitle: 'Kisah kami', detailsTitle: 'Maklumat majlis', contactsTitle: 'Hubungi keluarga kami' }
  });
  history.scrollRestoration = 'manual'; window.scrollTo(0, 0);
  Card.bind(document); Card.music.attach($('#music')); Card.music.wake(); Card.contacts($('#people'));
  $$('.seal b').forEach(b => (b.textContent = names.i1 + names.i2));
  $$('.arch-plate .script,.farewell .script').forEach(s => { const n = Math.max(names.first.length, names.second.length); if (n > 8) s.style.fontSize = `${(20 * 8 / n).toFixed(1)}vw`; });

  /* portraits and the guest book, filled from config */
  { const im = $('#couple'), src = (C.images || {}).couple; if (src) im.dataset.src = src; else $('.arch-plate').classList.add('no-photo'); im.onerror = () => $('.arch-plate').classList.add('no-photo'); const h = $('.arch-plate .script'), fit = () => { h.classList.toggle('long', names.both.length > 17); if (names.both.length <= 17 && innerWidth) Card.fitLine(h, innerWidth > 820 ? 84 : 76, 34); }; fit(); document.fonts && document.fonts.load('40px "Great Vibes"').then(fit); window.addEventListener('resize', fit); }
  Card.moments.forEach((m, i) => { const f = document.createElement('figure'); f.className = 'portrait'; f.innerHTML = '<button type="button"><span class="win"><img alt="" decoding="async"></span></button><figcaption><b><i></i> <span></span></b><p></p></figcaption>'; const im = $('img', f); im.dataset.src = m.photo; im.alt = m.title || ''; $('figcaption i', f).textContent = m.when || ''; $('figcaption span', f).textContent = m.title || ''; $('p', f).textContent = m.text || ''; $('button', f).addEventListener('click', () => Card.photo(i)); $('#walk').append(f); }); if (!Card.moments.length) $('#story').remove();
  { const d = C.details || [], book = $('#book'); if (!d.length) { $('#details').remove(); } else { const leaf = (html, c) => { const l = document.createElement('article'); l.className = 'leaf ' + (c || ''); l.innerHTML = `<div class="pg">${html}</div><div class="bk"></div>`; book.append(l); return l; }; $('h2', leaf('<svg class="crest" viewBox="0 0 200 170" aria-hidden="true"></svg><h2></h2>', 'cover')).textContent = t('detailsTitle'); d.forEach(x => { const l = leaf(`${Card.icon(x.icon)}<h3></h3><p></p>${(x.colours || []).length ? '<div class="dots"></div>' : ''}`); $('h3', l).textContent = x.title || ''; $('p', l).textContent = x.text || ''; (x.colours || []).forEach(k => { const i = document.createElement('i'); i.style.background = k; $('.dots', l).append(i); }); }); } }

  /* crest: crown, laurel and the couple's initials, drawn from code */
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  $$('.crest').forEach(s => {
    for (const sd of [-1, 1]) { el('path', { class: 'gl', d: `M100 158C${100 + sd * 62} 152 ${100 + sd * 88} 108 ${100 + sd * 68} 58` }, s); for (let i = 0; i < 9; i++) { const u = (i + .7) / 9.2, a = .18 + u * 1.9, r = 78, x = 100 + sd * Math.sin(a) * r * .98, y = 82 + Math.cos(a) * r * .93; for (const o of [-1, 1]) el('path', { class: 'g', d: 'M0 0C5 -7 14 -9 22 -3C14 4 6 5 0 0Z', transform: `translate(${x} ${y}) rotate(${(sd > 0 ? -90 : -90) + (sd * -a * 57.3) + (sd > 0 ? 0 : 0) + sd * 90 * (sd > 0 ? 0 : 0) + o * 34 + (sd < 0 ? 0 : 0)}) scale(${.92 - u * .22})` }, s); } }
    el('path', { class: 'g', d: 'M72 46L66 20L82 32L100 10L118 32L134 20L128 46Z' }, s); el('rect', { class: 'g', x: 71, y: 49, width: 58, height: 6 }, s); [[66, 17], [100, 7], [134, 17]].forEach(([x, y]) => el('circle', { class: 'g', cx: x, cy: y, r: 4.4 }, s));
    el('text', { x: 100, y: 112 }, s).textContent = names.i1 + names.i2;
  });

  /* gold clock whose hands travel to the hour of the ceremony */
  const clock = (() => {
    const s = $('#clock'); if (!s) return null; const d = el('defs', {}, s), g = el('radialGradient', { id: 'cg', cx: '38%', cy: '30%', r: '80%' }, d); [[0, '#fff3c9'], [.35, '#e6bd64'], [.7, '#b07c27'], [1, '#7f5415']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g)); const f = el('radialGradient', { id: 'cf', cx: '42%', cy: '34%', r: '75%' }, d); [[0, '#ffffff'], [.7, '#fff8e8'], [1, '#f0dfbd']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, f));
    for (let i = 0; i < 24; i++) el('circle', { cx: 200 + Math.cos(i * Math.PI / 12) * 186, cy: 200 + Math.sin(i * Math.PI / 12) * 186, r: 13, fill: 'url(#cg)' }, s);
    el('circle', { cx: 200, cy: 200, r: 186, fill: 'url(#cg)' }, s); el('circle', { cx: 200, cy: 200, r: 160, fill: '#8a5c1a' }, s); el('circle', { cx: 200, cy: 200, r: 156, fill: 'url(#cf)' }, s);
    'XII,I,II,III,IV,V,VI,VII,VIII,IX,X,XI'.split(',').forEach((n, i) => { const a = i * Math.PI / 6, x = 200 + Math.sin(a) * 124, y = 200 - Math.cos(a) * 124; const e = el('text', { x, y: y + 11, 'text-anchor': 'middle', fill: '#16233d', style: 'font:700 34px "EB Garamond",serif' }, s); e.textContent = n; }); for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; el('line', { x1: 200 + Math.sin(a) * 150, y1: 200 - Math.cos(a) * 150, x2: 200 + Math.sin(a) * (i % 5 ? 145 : 140), y2: 200 - Math.cos(a) * (i % 5 ? 145 : 140), stroke: '#8a5c1a', 'stroke-width': i % 5 ? 1.6 : 3.4 }, s); }
    const h = el('path', { d: 'M194 214L196 128Q186 118 200 92Q214 118 204 128L206 214Z', fill: '#16233d' }, s), m = el('path', { d: 'M196 222L197.500 84Q192 76 200 54Q208 76 202.500 84L204 222Z', fill: '#16233d' }, s); el('circle', { cx: 200, cy: 200, r: 11, fill: 'url(#cg)' }, s);
    const [H, M] = (C.time || '11:00').split(':').map(Number); return { set(p) { const mins = (H % 12 * 60 + M) - (1 - p) * 60 * 15; m.setAttribute('transform', `rotate(${(mins % 60) * 6} 200 200)`); h.setAttribute('transform', `rotate(${mins / 2} 200 200)`); } };
  })(); clock && clock.set(1);

  $('#steps').append(...(C.schedule || []).map(x => { const li = document.createElement('li'); li.className = 'plate'; li.innerHTML = '<p class="t"></p><p class="w"></p><p class="n"></p>'; $('.t', li).textContent = Card.clock(x.time); $('.w', li).textContent = x.title; $('.n', li).textContent = x.note || ''; return li; }));
  Card.countdown(v => { ['days', 'hours', 'minutes', 'seconds'].forEach(k => { $(`[data-c=${k}]`).textContent = v[k]; }); const done = v.state !== 'before'; $('#count').style.display = done ? 'none' : ''; $('#count-done').hidden = !done; if (done) $('#count-done').textContent = t(v.state); });

  let world = null, S = null, dir = null, engine = null; const has = id => !!$(id);
  const fonts = document.fonts ? Promise.race([Promise.all(['40px "Great Vibes"', '600 20px "EB Garamond"', '700 20px "EB Garamond"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 4000))]) : Promise.resolve();
  Promise.all([Card.load({ room: C.images.room, clean: C.images.clean, mask: C.images.mask, leaf: C.images.leaf, frame: C.images.frame }, f => { $('#bar').style.transform = `scaleX(${f})`; }), fonts]).then(([img]) => { Card.later();
    if (window.WebGLRenderingContext && img.room && img.leaf && img.frame) { try { world = window.World($('#stage'), img, { kind: 'hall', ai: 1536 / 2720, vp: 1 - .598, box: [.2823, .522, .0827], rise: .52, end: 4.4, gain: 1.10, wideStart: .9, door: [.2482, .2486, .4631, -.4891], particles: 60, size: 15, fall: .006 }); } catch (e) { console.warn('3D picture off:', e.message); world = null; } }
    if (!world) { root.classList.add('no-webgl'); S = {}; }
    else {
      S = world.S; const tick = (time, dt) => { if (dir) dir.update(dt, reduced ? 0 : 10); world.draw(reduced ? 3 : time); };
      if (reduced) { const still = () => tick(0, 1); window.addEventListener('scroll', () => requestAnimationFrame(still), { passive: true }); window.addEventListener('resize', still); engine = { still }; }
      else { engine = Card.loop(tick); engine.onQuality = v => { world.quality = v; }; window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') gsap.to(S, { px: e.clientX / innerWidth * 2 - 1, py: 1 - e.clientY / innerHeight * 2, duration: 1.2, overwrite: 'auto' }); }, { passive: true }); }
    }
    story(); engine && engine.still && engine.still(); window.__card = { opened: 2 }; window.__scene = world;
    gsap.to('#loading', { autoAlpha: 0, duration: .5 }); if (!reduced) gsap.from('.plaque > *', { opacity: 0, y: 18, duration: .9, stagger: .14, ease: 'power2.out', delay: .15 }); Card.cue();
  });

  function story() {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); const at = Card.spot, K = (sel, f, vh, v) => ({ y: at(sel, f, vh), v }), IF = (id, list) => (has(id) ? list() : []);
    const leaves = $$('.leaf'), nl = leaves.length; if (nl) $('#details').style.setProperty('--pages', nl);
    /* the camera: doors open, then one long walk. Every value depends only on how far the page is scrolled */
    if (world) dir = Card.director(S, () => [
      K('#cover', 0, 0, { open: 0, pass: 0, portal: 1, walk: 0, sun: 1.6, dust: 0, white: 0, camX: 0, camY: 0 }), K('#cover', .10, 0, { open: 0 }), K('#cover', .24, 0, { pass: 0 }), K('#cover', .62, 0, { open: 1 }), K('#cover', .80, 0, { pass: .94, portal: 1, dust: 1 }), K('#cover', .88, 0, { portal: 0 }), K('#cover', 1, 0, { walk: .12, sun: 1 }),
      K('#names', .5, 0, { walk: .24 }), K('#message', .5, 0, { walk: .48, camX: -.05, sun: 1.25 }), ...IF('#story', () => [K('#story', 0, 0, { walk: .62, camX: 0, sun: 1 }), K('#story', .5, 0, { camX: .03 }), K('#story', 1, 0, { walk: 1.26, camX: 0 })]),
      K('#date', .5, 0, { walk: 1.42, camX: .05, camY: .03 }), K('#programme', 0, 0, { camX: 0, camY: 0 }), K('#programme', 1, 0, { walk: 1.74, sun: 1.1 }), K('#venue', .5, 0, { walk: 1.94, camX: -.03, white: 0 }),
      ...IF('#details', () => [K('#details', .1, 0, { walk: 2.12, camX: .02 }), K('#details', 1, 0, { walk: 2.34, camX: 0, white: .05 })]), ...IF('#contacts', () => [K('#contacts', .5, 0, { walk: 2.52, white: .12, sun: 1.5 })]), K('#closing', 0, 0, { walk: 3.0, white: .55, sun: 2 }), K('#closing', 1, 0, { walk: 3.3, white: .94 })]);
    const again = () => { ScrollTrigger.refresh(); dir && dir.refresh(); }; window.addEventListener('resize', () => dir && dir.refresh()); window.addEventListener('load', again); setTimeout(again, 500); setTimeout(again, 2500);
    if (reduced) { if (S) S.open = 1; $('#cover').style.height = '100svh'; $('#names').style.marginTop = 0; if (nl) { $('#details').style.height = 'auto'; $('#details .hold').style.cssText = 'position:relative;height:auto;overflow:visible;padding:10vh 20px'; $('#book').style.cssText = 'height:auto;display:grid;gap:22px;margin:0'; leaves.forEach(l => { l.style.cssText = 'position:relative;min-height:400px'; }); } clock && clock.set(1); return; }
    const scrub = (trigger, start, end, x) => Object.assign({ trigger, start, end, scrub: true }, x);
    gsap.to('.plaque', { rotateX: 74, y: () => -innerHeight * .62, z: 160, opacity: 0, transformOrigin: '50% 0%', ease: 'power1.in', scrollTrigger: scrub('#cover', 'top top', () => `top+=${innerHeight * .62} top`) });
    /* cards tilt up out of the gallery as they arrive, and lean away as they leave */
    const rise = (sel, side) => $$(sel).forEach((e, i) => { const s = side || (i % 2 ? 1 : -1); gsap.fromTo(e, { z: -420, rotateX: 26, rotateY: s * -22, opacity: 0 }, { z: 0, rotateX: 0, rotateY: 0, opacity: 1, ease: 'power2.out', scrollTrigger: scrub(e, 'top 104%', 'top 48%') }); gsap.fromTo(e, { rotateX: 0, z: 0 }, { rotateX: -20, z: 110, ease: 'power1.in', immediateRender: false, scrollTrigger: scrub(e, 'bottom 52%', 'bottom -6%') }); });
    rise('.arch-plate', 1); rise('.portrait'); rise('.clock-wrap', 1); rise('#steps li'); rise('.venue-plate', -1); rise('.people-plate', 1);
    gsap.fromTo('.arch-photo img', { yPercent: 0 }, { yPercent: -13, ease: 'none', scrollTrigger: scrub('.arch-plate', 'top bottom', 'bottom top') }); $$('.portrait img').forEach(im => gsap.fromTo(im, { yPercent: -15 }, { yPercent: 0, ease: 'none', scrollTrigger: scrub(im.closest('.portrait'), 'top bottom', 'bottom top') }));
    $$('.ribbon').forEach(e => gsap.fromTo(e, { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: scrub(e, 'top 96%', 'top 66%') }));
    /* the letter opens fold by fold */
    gsap.set('.f2', { rotateX: -179 }); gsap.set('.f3', { rotateX: 179 }); gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrub('#letter', 'top 88%', 'top 14%') }).fromTo('#letter', { rotateZ: -9, rotateY: 22, z: -260, opacity: 0 }, { rotateZ: 0, rotateY: 0, z: 0, opacity: 1, duration: .8, ease: 'power2.out' }).to('.f2', { rotateX: 0, duration: 1 }, .55).to('.f3', { rotateX: 0, duration: .9 }, 1.35);
    const c = { p: 0 }; gsap.to(c, { p: 1, ease: 'power1.out', onUpdate: () => clock && clock.set(c.p), scrollTrigger: scrub('#date', 'top 90%', 'center 46%') });
    /* the guest book: one page turns at a time */
    if (nl) { const turn = p => leaves.forEach((l, i) => { const k = clamp((p * (nl - .15) - i - .42) / .58, 0, 1), e = k * k * (3 - 2 * k), last = i === nl - 1; l.style.transform = `translateZ(${(nl - i) * 1.6 - e * 2}px) rotateY(${last ? 0 : (-e * 172).toFixed(2)}deg)`; l.style.zIndex = e > .5 ? i : nl - i; l.style.visibility = e >= .999 && !last ? 'hidden' : 'visible'; }); const bk = { p: 0 }; turn(0); gsap.to(bk, { p: 1, ease: 'none', onUpdate: () => turn(bk.p), scrollTrigger: scrub('#details', 'top top', 'bottom bottom') }); gsap.fromTo('.book', { z: -500, rotateX: 30, opacity: 0 }, { z: 0, rotateX: 0, opacity: 1, ease: 'power2.out', scrollTrigger: scrub('#details', 'top 90%', 'top 8%') }); }
    gsap.from('.farewell > *', { opacity: 0, y: 46, stagger: .25, ease: 'power2.out', scrollTrigger: scrub('#closing', 'top 62%', 'center 62%') });
  }
})();
