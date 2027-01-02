/* ------------------------------------------------------------------
   core.js : the working parts every invitation shares.
   Reads window.WEDDING (config.js). There are no customer details here.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  const C = window.WEDDING || {};
  /* Preview page only: shows a design with names a visitor typed there. They arrive through the frame's own name, so nothing is stored or sent. */
  try {
    const live = window.parent !== window && /^kad:(.+)$/.exec(window.name);
    if (live) { const v = JSON.parse(decodeURIComponent(live[1])), c = C.couple = Object.assign({}, C.couple); if (v.bride) { c.bride = v.bride; c.brideFull = v.bride; } if (v.groom) { c.groom = v.groom; c.groomFull = v.groom; } if (v.bride || v.groom) c.jawi = ''; }
  } catch (e) { /* keep the names from config.js */ }
  const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  const TEXT = {
    en: {
      days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds',
      today: 'Today is the day', past: 'With love, we are married',
      directions: 'Open in Google Maps', waze: 'Open in Waze', calendar: 'Add to calendar',
      musicOn: 'Play music', musicOff: 'Pause music', music: 'Music',
      swipe: 'Swipe up', close: 'Close', next: 'Next photo', prev: 'Previous photo', photo: 'Photo', call: 'Call', whatsapp: 'WhatsApp',
      until: 'until', loading: 'Preparing your invitation'
    },
    ms: {
      days: 'hari', hours: 'jam', minutes: 'minit', seconds: 'saat',
      today: 'Hari ini harinya', past: 'Alhamdulillah, majlis telah selamat berlangsung',
      directions: 'Buka di Google Maps', waze: 'Buka di Waze', calendar: 'Simpan dalam kalendar',
      musicOn: 'Mainkan muzik', musicOff: 'Hentikan muzik', music: 'Muzik',
      swipe: 'Swipe ke atas', close: 'Tutup', next: 'Gambar seterusnya', prev: 'Gambar sebelumnya', photo: 'Gambar', call: 'Telefon', whatsapp: 'WhatsApp',
      until: 'hingga', loading: 'Menyediakan jemputan anda'
    }
  };
  const lang = C.language === 'ms' ? 'ms' : 'en';
  const MONTHS = { en: ['January','February','March','April','May','June','July','August','September','October','November','December'], ms: ['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'] };
  const DAYS = { en: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], ms: ['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'] };
  const t = k => (C.text && C.text[k]) || TEXT[lang][k] || TEXT.en[k] || k;

  /* ---------- date and time (always the wedding's own time zone) ---------- */
  const [Y, M, D] = String(C.date || '2030-01-01').split('-').map(Number);
  const tz = C.timezone || '+08:00';
  const start = new Date(`${C.date}T${C.time || '11:00'}:00${tz}`);
  const end = new Date(`${C.date}T${C.endTime || C.time || '16:00'}:00${tz}`);
  const weekday = DAYS[lang][new Date(Date.UTC(Y, M - 1, D)).getUTCDay()];
  const clock = hm => {
    if (!hm) return '';
    const [h, m] = hm.split(':').map(Number), h12 = h % 12 || 12, mm = String(m).padStart(2, '0');
    if (lang === 'ms') { const p = h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam'; return `${h12}.${mm} ${p}`; }
    return `${h12}:${mm} ${h < 12 ? 'am' : 'pm'}`;
  };
  const longDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[lang][m - 1]} ${y}`; };
  const date = {
    start, end, weekday, day: String(D), day2: String(D).padStart(2, '0'), month: MONTHS[lang][M - 1], month2: String(M).padStart(2, '0'), year: String(Y),
    full: `${weekday}, ${D} ${MONTHS[lang][M - 1]} ${Y}`, short: `${D} ${MONTHS[lang][M - 1]} ${Y}`,
    time: clock(C.time), range: C.endTime ? `${clock(C.time)} ${t('until')} ${clock(C.endTime)}` : clock(C.time)
  };
  const bride = get(C, 'couple.bride') || 'Bride', groom = get(C, 'couple.groom') || 'Groom';
  const first = C.couple && C.couple.groomFirst ? groom : bride, second = first === bride ? groom : bride;
  const names = { bride, groom, first, second, both: `${first} & ${second}`, i1: first.trim()[0] || '', i2: second.trim()[0] || '' };

  /* ---------- links ---------- */
  const venueText = [get(C, 'venue.name'), get(C, 'venue.address')].filter(Boolean).join(', ');
  const maps = get(C, 'venue.mapsUrl') || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueText)}`;
  const stamp = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const calendar = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(names.both) + `&dates=${stamp(start)}/${stamp(end > start ? end : new Date(+start + 36e5 * 4))}` + '&location=' + encodeURIComponent(venueText);
  const local = n => { const m = /^60(\d{2})(\d{3,4})(\d{4})$/.exec(n); return m ? `0${m[1]}-${m[2]} ${m[3]}` : n && `+${n}`; };
  const intl = n => String(n || '').replace(/\D/g, '').replace(/^0(?=\d{8,10}$)/, '60');

  /* ---------- fill the page from config ---------- */
  function bind(root) {
    const src = { ...C, date, names };
    $$('[data-bind]', root).forEach(el => { const v = get(src, el.dataset.bind); if (v == null || v === '') { (el.closest('[data-optional]') || el).hidden = true; } else el.textContent = v; });
    $$('[data-t]', root).forEach(el => { el.textContent = t(el.dataset.t); });
    $$('[data-t-label]', root).forEach(el => el.setAttribute('aria-label', t(el.dataset.tLabel)));
    $$('[data-link]', root).forEach(el => {
      const href = { maps, waze: get(C, 'venue.wazeUrl'), calendar }[el.dataset.link];
      if (!href) { el.hidden = true; return; }
      el.href = href; el.target = '_blank'; el.rel = 'noopener';
    });
    document.documentElement.lang = lang;
    document.title = C.pageTitle || `${names.both}, ${date.short}`;
  }

  /* ---------- countdown ---------- */
  function countdown(onTick) {
    let last = '';
    const run = () => {
      const now = Date.now(), ms = start - now, s = Math.max(0, Math.floor(ms / 1000));
      const v = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60, state: ms > 0 ? 'before' : now < +end + 36e5 * 6 ? 'today' : 'past' };
      const key = JSON.stringify(v); if (key !== last) { last = key; onTick(v); }
    };
    run(); return setInterval(run, 250);
  }

  /* ---------- music ---------- */
  const music = (() => {
    const src = get(C, 'music.src'), vol = clamp(get(C, 'music.volume') ?? 0.6, 0, 1); let a = null, want = false, buttons = [], fade = 0;
    const paint = () => buttons.forEach(b => { const on = !!a && !a.paused; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', t(on ? 'musicOff' : 'musicOn')); b.classList.toggle('is-playing', on); });
    const make = () => {
      if (a || !src) return; a = new Audio(); a.loop = true; a.preload = 'auto'; a.src = src; a.volume = 0;
      a.addEventListener('play', paint); a.addEventListener('pause', paint);
      a.addEventListener('error', () => { buttons.forEach(b => (b.hidden = true)); want = false; }); // a missing file hides the button instead of leaving a dead one
    };
    const ramp = to => { clearInterval(fade); fade = setInterval(() => { const d = to - a.volume; if (Math.abs(d) < .03) { a.volume = to; clearInterval(fade); if (!to) a.pause(); } else a.volume = clamp(a.volume + Math.sign(d) * .03, 0, 1); }, 50); };
    const play = () => { make(); if (!a) return; want = true; const p = a.play(); if (p) p.then(() => { ramp(vol); paint(); }).catch(() => { want = false; paint(); }); else ramp(vol); };
    const pause = () => { want = false; if (a) ramp(0); setTimeout(paint, 900); };
    document.addEventListener('visibilitychange', () => { if (!a) return; if (document.hidden) a.pause(); else if (want) a.play().catch(() => {}); });
    /* phones only allow sound after a touch: the first tap or swipe anywhere starts it */
    const wake = () => { if (!src) return; const ev = ['touchend', 'pointerup', 'click', 'keydown'], off = () => ev.forEach(n => window.removeEventListener(n, go, true)); let done = false; function go(e) { if (done || (e.target.closest && e.target.closest('#music'))) { off(); return; } make(); if (!a) return; const p = a.play(); if (p) p.then(() => { done = true; want = true; off(); ramp(vol); paint(); }).catch(() => {}); } ev.forEach(n => window.addEventListener(n, go, { capture: true, passive: true })); };
    return { play, pause, wake, get on() { return !!a && !a.paused && want; }, toggle() { this.on ? pause() : play(); }, attach(b) { if (!src) { b.hidden = true; return; } buttons.push(b); b.addEventListener('click', () => this.toggle()); paint(); }, get el() { return a; } };
  })();

  /* ---------- a clear sign that there is more below ---------- */
  function cue() {
    const c = document.createElement('div'); c.id = 'cue'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<svg viewBox="0 0 24 30"><path d="M4 18L12 10L20 18"/><path d="M4 27L12 19L20 27"/></svg><span></span>'; $('span', c).textContent = t('swipe'); document.body.append(c);
    let idle = 0, shown = false; const show = v => { if (v !== shown) { shown = v; c.classList.toggle('is-on', v); } }, atEnd = () => scrollY > document.documentElement.scrollHeight - innerHeight * 1.7;
    window.addEventListener('scroll', () => { if (scrollY > innerHeight * .06) show(false); clearTimeout(idle); idle = setTimeout(() => { if (!atEnd()) show(true); }, 3200); }, { passive: true }); show(true);
  }

  /* ---------- photos: tap one to see it full screen, then swipe ---------- */
  const moments = (C.story || []).filter(m => m && m.photo); let box = null, back = null;
  function photo(i) {
    back = document.activeElement;
    if (!box) {
      box = document.createElement('div'); box.id = 'photos'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', t('photo')); box.innerHTML = '<div class="rail"></div><button type="button" class="x"></button><button type="button" class="pv">‹</button><button type="button" class="nx">›</button>';
      const r = $('.rail', box); moments.forEach((m, k) => { const f = document.createElement('figure'), im = new Image(), c = document.createElement('figcaption'); im.src = m.photo; im.alt = m.title || `${t('photo')} ${k + 1}`; c.textContent = [m.when, m.title].filter(Boolean).join(', '); f.append(im, c); r.append(f); });
      const go = d => r.scrollBy({ left: d * r.clientWidth, behavior: 'smooth' }), close = () => { box.hidden = true; document.documentElement.style.overflow = ''; back && back.focus({ preventScroll: true }); }; $('.x', box).textContent = t('close'); $('.pv', box).setAttribute('aria-label', t('prev')); $('.nx', box).setAttribute('aria-label', t('next')); $('.x', box).onclick = close; $('.pv', box).onclick = () => go(-1); $('.nx', box).onclick = () => go(1);
      window.addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }); document.body.append(box);
    }
    box.hidden = false; document.documentElement.style.overflow = 'hidden'; const r = $('.rail', box); r.scrollLeft = i * r.clientWidth; $('.x', box).focus({ preventScroll: true });
  }

  /* ---------- people to ask, with real call and WhatsApp links ---------- */
  function contacts(root) {
    const list = (C.contacts || []).filter(c => c && c.name); const sec = root.closest('section'); if (!list.length) { if (sec) sec.remove(); return; }
    list.forEach(c => { const d = document.createElement('div'); d.className = 'person'; d.innerHTML = '<p class="nm"></p><p class="rl"></p><p class="no"></p><div class="go"></div>'; $('.nm', d).textContent = c.name; $('.rl', d).textContent = c.role || ''; const n = intl(c.phone); $('.no', d).textContent = local(n); if (n) [['call', `tel:+${n}`], ['whatsapp', `https://wa.me/${n}`]].forEach(([k, h]) => { const a = document.createElement('a'); a.className = 'btn'; a.href = h; if (k === 'whatsapp') { a.target = '_blank'; a.rel = 'noopener'; } a.textContent = t(k); a.setAttribute('aria-label', `${t(k)} ${c.name}`); $('.go', d).append(a); }); root.append(d); });
  }

  /* ---------- small line drawings for the details ---------- */
  const DRAW = {
    dress: 'M50 42C40 30 22 24 12 28C8 42 8 58 12 72C22 76 40 70 50 58C60 70 78 76 88 72C92 58 92 42 88 28C78 24 60 30 50 42ZM43 42H57V58H43ZM22 40C28 46 34 48 42 49M22 60C28 54 34 52 42 51M78 40C72 46 66 48 58 49M78 60C72 54 66 52 58 51',
    parking: 'M10 62V48L24 44L34 28H64L78 44L90 48V62H80M66 62H36M24 62H10M30 44H72M49 28V44M30 54A8 8 0 1 0 30 70A8 8 0 1 0 30 54M73 54A8 8 0 1 0 73 70A8 8 0 1 0 73 54',
    stay: 'M30 30A16 16 0 1 0 30 62A16 16 0 1 0 30 30M30 41A5 5 0 1 0 30 51A5 5 0 1 0 30 41M46 46H90M90 46V60M78 46V57M66 46V54',
    gift: 'M16 44H84V84H16ZM12 30H88V44H12ZM50 30V84M50 30C40 30 26 28 26 19C26 10 40 10 50 30C60 10 74 10 74 19C74 28 60 30 50 30',
    children: 'M50 12C34 12 26 24 26 36C26 50 38 62 50 64C62 62 74 50 74 36C74 24 66 12 50 12ZM50 64L45 70H55ZM50 70C44 76 56 82 50 92M36 30C38 24 42 21 47 20',
    weather: 'M50 30A20 20 0 1 0 50 70A20 20 0 1 0 50 30M50 8V18M50 82V92M8 50H18M82 50H92M20 20L27 27M73 73L80 80M80 20L73 27M27 73L20 80',
    camera: 'M12 32H32L38 22H62L68 32H88V78H12ZM50 38A16 16 0 1 0 50 70A16 16 0 1 0 50 38M76 41H80'
  };
  const icon = n => `<svg class="ico" viewBox="0 0 100 100" aria-hidden="true"><path d="${DRAW[n] || DRAW.gift}"/></svg>`;

  /* ---------- loading: real progress, never blocks for ever ---------- */
  function load(list, onProgress, timeout) {
    let done = 0; const out = {}; const step = () => { done++; onProgress && onProgress(done / Object.keys(list).length); };
    const all = Object.entries(list).map(([k, src]) => new Promise(res => { const im = new Image(); im.decoding = 'async'; im.onload = () => { out[k] = im; step(); res(); }; im.onerror = () => { out[k] = null; step(); res(); }; im.src = src; }));
    return Promise.race([Promise.all(all), new Promise(r => setTimeout(r, timeout || 15000))]).then(() => out);
  }

  /* photographs further down wait until the opening scene is ready, so the card opens sooner */
  const later = () => $$('img[data-src]').forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); });

  /* ---------- one animation loop that lowers quality before it ever drops frames ---------- */
  function loop(draw) {
    let raf = 0, last = 0, t0 = performance.now(), acc = 0, n = 0, before = 0, settled = false, again = false, paused = false, skip = 12, moved = performance.now() + 2500, rest = false; const levels = [1, .84, .68, .54]; let li = 0;
    const api = { quality: 1, onQuality: null, stop() { paused = true; cancelAnimationFrame(raf); }, start() { if (paused) { paused = false; last = 0; raf = requestAnimationFrame(f); } } };
    const go = i => { li = i; api.quality = levels[li]; api.onQuality && api.onQuality(api.quality); };
    /* Lowers the picture size only while that really makes it faster. A phone in battery saving mode is held at 30 frames a second by the system: there, full quality stays. */
    function judge(avg) { if (settled) return; if (li && avg > before * .9) { go(li - 1); settled = true; } else if (avg > 26 && li < levels.length - 1) { before = avg; skip = 12; go(li + 1); } else if (avg <= 26) { if (li && avg < 20 && !again) { again = true; before = 1e9; skip = 12; go(li - 1); } else settled = li > 0; } }
    function f(now) {
      if (paused) return; raf = requestAnimationFrame(f); if (now - moved > 1500 && (rest = !rest)) return; const dt = last ? now - last : 16; last = now; if (now - moved > 1500) { draw((now - t0) / 1000, Math.min(dt, 50) / 1000); return; }
      if (dt < 120) { if (skip > 0) skip--; else { acc += dt; n++; } } if (n >= 45) { const avg = acc / n; acc = n = 0; judge(avg); }
      draw((now - t0) / 1000, Math.min(dt, 50) / 1000);
    }
    ['scroll', 'touchmove', 'pointermove'].forEach(e => window.addEventListener(e, () => { moved = performance.now(); }, { passive: true }));
    raf = requestAnimationFrame(f);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else if (!paused) { last = 0; skip = 20; raf = requestAnimationFrame(f); } });
    return api;
  }

  /* ---------- director: scene values are a pure function of scroll, so jumping anywhere always lands right ---------- */
  function director(S, build) {
    let P = {}; const ease = x => x * x * (3 - 2 * x);
    const refresh = () => { P = {}; build().forEach(k => { for (const n in k.v) (P[n] = P[n] || []).push([k.y, k.v[n]]); }); for (const n in P) P[n].sort((a, b) => a[0] - b[0]); };
    const at = (n, y) => { const a = P[n]; if (y <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (y < a[i][0]) { const d = a[i][0] - a[i - 1][0]; return lerp(a[i - 1][1], a[i][1], d > 0 ? ease((y - a[i - 1][0]) / d) : 1); } return a[a.length - 1][1]; };
    refresh(); return { refresh, at, update(dt, rate) { const y = window.scrollY, k = rate === 0 ? 1 : 1 - Math.exp(-dt * (rate || 7)); for (const n in P) { const v = at(n, y); S[n] += (v - S[n]) * k; } } };
  }
  /* a strip that runs sideways: an ordinary swipe up moves it, and so does a swipe along it */
  function sideways(el) {
    let sx = 0, sy = 0, v = 0, side = null, last = 0, raf = 0; const o = { passive: true };
    el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; side = null; v = 0; last = performance.now(); cancelAnimationFrame(raf); }, o);
    el.addEventListener('touchmove', e => { const p = e.touches[0], dx = p.clientX - sx, dy = p.clientY - sy, now = performance.now(); if (side === null && Math.hypot(dx, dy) > 8) side = Math.abs(dx) > Math.abs(dy); if (side) { window.scrollBy(0, -dx); v = v * .6 - dx / Math.max(8, now - last) * 16 * .4; } last = now; sx = p.clientX; sy = p.clientY; }, o);
    el.addEventListener('touchend', () => { if (!side) return; const go = () => { if (Math.abs(v) < .4) return; window.scrollBy(0, v); v *= .945; raf = requestAnimationFrame(go); }; go(); }, o);
  }

  /* position of a section: f=0 is its top reaching the top of the screen, f=1 is its bottom reaching the bottom */
  const spot = (sel, f, vh) => { const e = $(sel), H = window.innerHeight; const top = e.getBoundingClientRect().top + window.scrollY; return top + (e.offsetHeight - H) * (f || 0) + (vh || 0) * H; };
  /* set a line of type as large as its box allows */
  function fitLine(el, max, min) { el.style.whiteSpace = 'nowrap'; el.style.display = 'inline-block'; el.style.fontSize = max + 'px'; const box = el.parentElement, cs = getComputedStyle(box), w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), k = w / el.offsetWidth; el.style.fontSize = Math.max(min || 20, Math.min(max, max * k * .97)).toFixed(1) + 'px'; return k; }
  /* split a paragraph into its real lines so each can be revealed */
  function lines(el) { const txt = el.textContent.trim(); el.textContent = ''; const ws = txt.split(/\s+/).map(w => { const s = document.createElement('span'); s.textContent = w; el.append(s, ' '); return s; }); const rows = []; ws.forEach(s => { const y = s.offsetTop; const r = rows[rows.length - 1]; if (r && Math.abs(r.y - y) < 6) r.w.push(s.textContent); else rows.push({ y, w: [s.textContent] }); }); el.textContent = ''; return rows.map(r => { const o = document.createElement('span'), i = document.createElement('i'); o.className = 'ln'; i.textContent = r.w.join(' '); o.append(i, ' '); el.append(o); return i; }); }

  window.Card = { director, spot, sideways, lines, C, $, $$, t, lang, get, clamp, lerp, date, names, bind, countdown, music, cue, moments, photo, contacts, icon, load, later, loop, reduced, fitLine, clock, longDate, links: { maps, calendar }, extend(x) { for (const k in x) Object.assign(TEXT[k], x[k]); } };
})();
