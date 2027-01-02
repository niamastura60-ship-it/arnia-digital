/* ------------------------------------------------------------------
   gl.js : a very small WebGL helper (about 2 KB) for the animated scenes.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  const QUAD = 'attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  window.GL = function (canvas, opt) {
    const o = Object.assign({ alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' }, opt);
    const gl = canvas.getContext('webgl', o) || canvas.getContext('experimental-webgl', o);
    if (!gl) return null;
    const api = { gl, lost: false };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); api.lost = true; document.documentElement.classList.add('no-webgl'); });
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    api.program = (fs, vs) => {
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs || QUAD)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float;\n' + fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = { l: gl.getUniformLocation(p, a.name), t: a.type, n: a.size }; }
      return { p, u };
    };
    api.set = (prog, vals) => {
      let unit = 0;
      for (const k in vals) {
        const u = prog.u[k]; if (!u) continue; const v = vals[k];
        if (u.t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v && v.tex ? v.tex : v); gl.uniform1i(u.l, unit++); }
        else if (u.t === gl.FLOAT) u.n > 1 ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
        else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v); else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v); else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v);
        else if (u.t === gl.INT) gl.uniform1i(u.l, v);
      }
    };
    api.draw = (prog, vals, target) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null); gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
      gl.useProgram(prog.p); gl.bindBuffer(gl.ARRAY_BUFFER, buf); const a = gl.getAttribLocation(prog.p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      api.set(prog, vals); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const pot = v => (v & (v - 1)) === 0;
    api.texture = (img, { repeat = false, mip = false, premul = true, flip = true } = {}) => {
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      if (!img) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return tx; }
      let src = img, w = img.width, h = img.height; const max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
      if (((repeat || mip) && !(pot(w) && pot(h))) || w > max || h > max) {
        const c = document.createElement('canvas'), p2 = v => Math.min(max, Math.pow(2, Math.round(Math.log2(v)))); c.width = repeat || mip ? p2(w) : Math.min(w, max); c.height = repeat || mip ? p2(h) : Math.min(h, max); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); src = c;
      }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return tx;
    };
    api.target = (w, h) => {
      const tex = gl.createTexture(), fb = gl.createFramebuffer(), t = { tex, fb, w, h };
      t.resize = (W, H) => { t.w = W; t.h = H; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); };
      t.resize(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return t;
    };
    /* canvas follows its CSS box; dpr is capped so phones stay smooth */
    /* never draws more than about one million points, so large and very sharp screens stay as smooth as small ones */
    const BUDGET = 1.05e6;
    api.fit = (maxDpr, quality) => { const cw = canvas.clientWidth, ch = canvas.clientHeight, d = Math.min(window.devicePixelRatio || 1, maxDpr, Math.sqrt(BUDGET / Math.max(1, cw * ch))) * (quality || 1), w = Math.max(2, Math.round(cw * d)), h = Math.max(2, Math.round(ch * d)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; return true; } return false; };
    return api;
  };
})();
