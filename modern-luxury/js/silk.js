/* ------------------------------------------------------------------
   silk.js : a real piece of cloth. About 1,900 points joined by threads,
   moved by gravity, air and touch, and lit like satin.
   The couple's names are printed on it, so they fold and fly with it.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 t;attribute float o;uniform float uA;varying vec3 vN;varying vec2 vT;varying float vO;varying vec3 vP;void main(){vN=n;vT=t;vO=o;vP=p;float s=1./(1.-p.z*.42);gl_Position=vec4(p.x/uA*s,p.y*s,-p.z*.2,1.);}`;
  const FS = `varying vec3 vN;varying vec2 vT;varying float vO;varying vec3 vP;uniform sampler2D uText;uniform float uT,uA;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  void main(){ vec3 n=normalize(vN); if(n.z<0.) n=-n; float wv=sin(vT.x*1500.)*sin(vT.y*1900.); n=normalize(n+vec3(wv*.010,wv*.008,0.)); vec3 V=vec3(0.,0.,1.);
    vec3 L1=normalize(vec3(-.62,.52,.58)),L2=normalize(vec3(.86,.18,.40)),L3=normalize(vec3(-.15,-.85,.35)); float d=dot(n,L1); float wr=clamp((d+.18)/1.18,0.,1.);
    vec3 c=mix(vec3(.20,.004,.016),vec3(.80,.030,.050),wr*wr*(1.1-.1*wr)); 
    float s1=pow(max(dot(n,normalize(L1+V)),0.),13.),s2=pow(max(dot(n,normalize(L1+V)),0.),58.),s3=pow(max(dot(n,normalize(L2+V)),0.),26.),s4=pow(max(dot(n,normalize(L3+V)),0.),20.);
    c+=vec3(1.,.15,.12)*s1*.40+vec3(1.,.78,.68)*s2*.46+vec3(1.,.22,.16)*s3*.32+vec3(.60,.05,.10)*s4*.26; float ao=clamp(vO,.42,1.12); c*=ao;
    vec4 tx=texture2D(uText,vT); vec3 ink=vec3(1.,.985,.955)*(.86+.20*wr)*mix(.90,1.,min(ao,1.)); c=mix(c,ink,tx.a*.96);
    float vg=length(vP.xy/vec2(max(uA,.75),1.)); c*=mix(1.,mix(.72,.96,tx.a),smoothstep(.45,1.4,vg)); c+=(h(gl_FragCoord.xy+fract(uT))-.5)*.016; gl_FragColor=vec4(c,1.); }`;

  window.Silk = function (canvas) {
    const G = window.GL(canvas, { alpha: true, antialias: true, depth: true }); if (!G) return null; const gl = G.gl; let prog; try { prog = G.program(FS, VS); } catch (e) { console.warn('Silk disabled:', e.message); return null; }
    const NX = 36, NY = 52, N = NX * NY, P = new Float32Array(N * 3), Q = new Float32Array(N * 3), M = new Float32Array(N * 3), O = new Float32Array(N), UV = new Float32Array(N * 2), IDX = new Uint16Array((NX - 1) * (NY - 1) * 6);
    for (let j = 0, k = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; IDX.set([a, a + NX, a + 1, a + 1, a + NX, a + NX + 1], k); k += 6; }
    const buf = [0, 1, 2, 3, 4].map(() => gl.createBuffer()); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf[4]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IDX, gl.STATIC_DRAW);
    let A = .5, lx, ly, tex = null, time = 0, touch = null, L = 0, goal = 0, speed = 0, away = false; const TOP = 1.14, OVER = 1.10, GATHER = 1.16;
    function layout() { A = canvas.clientWidth / canvas.clientHeight; lx = 2 * A * OVER * GATHER / (NX - 1); ly = (TOP + 1.16) / (NY - 1); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; UV[k * 2] = i / (NX - 1); UV[k * 2 + 1] = 1 - j / (NY - 1); } gl.bindBuffer(gl.ARRAY_BUFFER, buf[2]); gl.bufferData(gl.ARRAY_BUFFER, UV, gl.STATIC_DRAW); }
    const pinX = i => (i / (NX - 1) * 2 - 1) * A * OVER, pinZ = i => .055 * Math.sin(i * .92 + 1.1 * Math.sin(i * .31)) + .02 * Math.sin(i * 2.1);
    function hang() { for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = (j * NX + i) * 3; P[k] = Q[k] = pinX(i) + .012 * Math.sin(j * .3 + i); P[k + 1] = Q[k + 1] = TOP - j * ly; P[k + 2] = Q[k + 2] = pinZ(i) * (1 + j / NY * .6) + .02 * Math.sin(j * .22 + i * .4); } }
    function print(draw) { const c = document.createElement('canvas'), s = Math.min(2, window.devicePixelRatio || 1); c.width = Math.min(2048, Math.round(canvas.clientWidth * s * OVER)); c.height = Math.min(2048, Math.round(canvas.clientHeight * s * (TOP + 1.16) / 2)); const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); draw && draw(g, c.width, c.height, { top: (TOP - 1) / (TOP + 1.16), vis: 2 / (TOP + 1.16), side: (1 - 1 / OVER) / 2 }); if (tex) gl.deleteTexture(tex); tex = G.texture(c); }
    const link = (a, b, r, k) => { a *= 3; b *= 3; const x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (d - r) / d * k; P[a] += x * f; P[a + 1] += y * f; P[a + 2] += z * f; P[b] -= x * f; P[b + 1] -= y * f; P[b + 2] -= z * f; };
    function step(dt) {
      time += dt; const want = (goal - L) * (1 - Math.exp(-dt * 11)), most = dt * 1.5; speed = Math.max(-most, Math.min(most, want)); L += speed; if (Math.abs(goal - L) < .0006) L = goal; const fly = Math.min(1, Math.abs(speed) / dt * 1.2), g = -2.4, damp = .982 + .007 * fly, dt2 = dt * dt;
      for (let k = NX * 3, v = NX; v < N; v++, k += 3) { const i = v % NX, j = (v / NX) | 0; const air = (Math.sin(time * .9 + i * .21 + j * .09) + Math.sin(time * 1.7 - i * .13 + j * .17) * .6) * (.34 + .7 * fly) * (j / NY); for (let c = 0; c < 3; c++) { const p = P[k + c], nv = (p - Q[k + c]) * damp; Q[k + c] = p; P[k + c] = p + nv; } P[k + 1] += g * dt2; P[k + 2] += air * dt2;
        if (touch) { const dx = P[k] - touch.x, dy = P[k + 1] - touch.y, r = dx * dx + dy * dy; if (r < .12) { const f = (1 - r / .12); P[k + 2] += f * f * .010; P[k] += touch.vx * f * .25; P[k + 1] += touch.vy * f * .25; } } }
      for (let it = 0; it < 6; it++) {
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const v = j * NX + i; if (i < NX - 1) link(v, v + 1, lx, .5); if (j < NY - 1) link(v, v + NX, ly, .5); }
        for (let j = 0; j < NY - 2; j += 1) for (let i = it & 1; i < NX; i += 2) link(j * NX + i, (j + 2) * NX + i, ly * 2, .16);
        for (let i = 0; i < NX; i++) { const k = i * 3, u = Math.max(0, Math.min(1, L * 1.17 - i / (NX - 1) * .17)), e = u * u * (3 - 2 * u); P[k] = pinX(i) + e * .42 * A; P[k + 1] = TOP + e * 2.5; P[k + 2] = pinZ(i) + e * .34; }
        if (L < .16) { const lim = (1.05 - L * 6) * A; for (let j = 1; j < NY; j++) { const a = j * NX * 3, b = a + (NX - 1) * 3; if (P[a] > -lim) P[a] = -lim; if (P[b] < lim) P[b] = lim; } } /* at rest the cloth always reaches both edges of the screen */
        for (let k = 2; k < N * 3; k += 3) if (P[k] < -.06) P[k] = -.06;
      }
      if (L >= 1) { let all = 9; for (let v = 0; v < N; v += 7) all = Math.min(all, P[v * 3 + 1]); away = all > 1.16; } else away = false;
    }
    function normals() { for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const v = j * NX + i, k = v * 3, l = (i ? v - 1 : v) * 3, r = (i < NX - 1 ? v + 1 : v) * 3, u = (j ? v - NX : v) * 3, d = (j < NY - 1 ? v + NX : v) * 3; const ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[u] - P[d], by = P[u + 1] - P[d + 1], bz = P[u + 2] - P[d + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const q = Math.sqrt(x * x + y * y + z * z) || 1; M[k] = x / q; M[k + 1] = y / q; M[k + 2] = z / q; const i2 = Math.max(0, i - 3), i3 = Math.min(NX - 1, i + 3); O[v] = .80 + (P[k + 2] - (P[(j * NX + i2) * 3 + 2] + P[(j * NX + i3) * 3 + 2]) * .5) * 7.5; } }
    function render() {
      G.fit(2, api.quality); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (away) return; normals(); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(prog.p);
      const at = (name, b, size, data) => { const l = gl.getAttribLocation(prog.p, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); }; at('p', buf[0], 3, P); at('n', buf[1], 3, M); at('t', buf[2], 2); at('o', buf[3], 1, O);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf[4]); G.set(prog, { uA: A, uText: tex, uT: time }); gl.drawElements(gl.TRIANGLES, IDX.length, gl.UNSIGNED_SHORT, 0);
    }
    /* back from above: hang the cloth out flat again, at the height it is held now */
    function spread() { for (let i = 0; i < NX; i++) { const u = Math.max(0, Math.min(1, L * 1.17 - i / (NX - 1) * .17)), e = u * u * (3 - 2 * u); for (let j = 0; j < NY; j++) { const k = (j * NX + i) * 3; P[k] = Q[k] = pinX(i) + e * .42 * A; P[k + 1] = Q[k + 1] = TOP + e * 2.5 - j * ly; P[k + 2] = Q[k + 2] = pinZ(i) * (1 + j / NY * .6) + e * .34 + .02 * Math.sin(j * .22 + i * .4); } } }
    const api = {
      quality: 1, onAway: null,
      reset(draw) { layout(); hang(); print(draw); for (let i = 0; i < 160; i++) step(1 / 60); },
      resize(draw) { const was = A; layout(); for (let k = 0; k < N * 3; k += 3) { P[k] *= A / was; Q[k] *= A / was; } print(draw); },
      print, lift(v) { goal = Math.max(0, Math.min(1, v)); if (goal < 1 && away) { away = false; spread(); } },
      frame(dt) { const n = Math.max(1, Math.min(3, Math.round(dt * 60))); for (let i = 0; i < n; i++) if (!away) step(1 / 60); if (touch) { touch.vx *= .8; touch.vy *= .8; } render(); if (away && goal >= 1 && api.onAway) api.onAway(); },
      point(x, y, vx, vy) { touch = x == null ? null : { x: (x / canvas.clientWidth * 2 - 1) * A, y: 1 - y / canvas.clientHeight * 2, vx: vx / canvas.clientWidth * 2 * A, vy: -vy / canvas.clientHeight * 2 }; },
      get away() { return away; }, get at() { return L; }
    };
    return api;
  };
})();
