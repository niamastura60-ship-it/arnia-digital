/* ------------------------------------------------------------------
   world.js : lets the camera really walk into a picture.
   The picture is treated as a room (two sides, floor, ceiling, far end).
   For every pixel we work out which surface the eye meets from the new
   camera position, then read the picture at that spot. So one image
   becomes a continuous shot on any screen shape.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  const COMMON = `
  varying vec2 uv; uniform float uA,uT,uD,uM,uOpen,uWhite,uPortal,uSun,uWet,uRise; uniform vec2 uC,uVP,uCut; uniform vec3 uBox; uniform vec4 uDoor; uniform float uEnd,uAI,uGain,uGate;
  uniform sampler2D uRoom,uClean,uMask,uLeaf,uFrame,uNoise;
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n1(vec2 p){return texture2D(uNoise,p/64.).r;} float fbm(vec2 p){return n1(p)*.5+n1(p*2.03+7.1)*.27+n1(p*4.1+3.7)*.15+n1(p*8.3)*.08;}
  vec2 tex(vec2 s){ return vec2(.5+s.x/uAI,uVP.y+s.y); }
  /* distance to the room surface seen in direction q; side returns 1 on the floor */
  float room(vec2 q,out float side){ float W=uBox.x; float a=q.x>0.?q.x/(W-uC.x):-q.x/(W+uC.x); float b=q.y/(uBox.y-uC.y); float f=-q.y/(uBox.z+uC.y); float d=max(a,1e-4); side=0.;
    if(b>a){ float k=uRise; float A=a,B=b; float q2=B*B+k*k*A*A; float ds=B*B-q2*(1.-k*k); d=q2/(B+sqrt(max(ds,0.))); side=2.; }
    if(f>d){ d=f; side=1.; } float e=1./max(uEnd-uD,.14); if(e>d){ d=e; side=3.; } return 1./d; }
  vec3 grade(vec3 c){ c=pow(max(c,0.),vec3(.88))*uGain; float dl=(1.-uGate)*clamp(.34+.16*uD,0.,.72); vec3 sc=1.-(1.-min(c,1.))*(1.-min(c,1.)*.92); c=mix(c,sc,dl); c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.02,1.,.965),dl*.20); c*=vec3(.985,1.,1.045); float m=max(c.r,max(c.g,c.b)); float k=m<.80?m:.80+.20*(1.-exp(-(m-.80)/.20)); return c*(k/max(m,.001)); }
  `;
  const HALL = `
  vec3 scene(vec2 p){ vec2 q=p-vec2(0.,uVP.y-.5); float sd; float z=room(q,sd); vec2 s=(q*z+uC)/(z+uD); vec3 c=texture2D(uClean,tex(s)).rgb;
    if(sd==1.){ vec2 w=vec2(q.x*z*9.,(z+uD)*7.); c*=1.+.05*(n1(w*3.+uT*.05)-.5); }
    for(int i=2;i>=0;i--){ float zi=i==0?1.05:i==1?2.16:3.77; float t=zi-uD; if(t>.10){ vec2 si=(q*t+uC)/zi; vec2 ti=tex(si); float y=1.-ti.y; float lo=i==0?0.:i==1?.327:.441; float hi=i==0?.327:i==1?.441:.56; if(y>lo&&y<hi){ float m=texture2D(uMask,ti).r*smoothstep(.10,.30,t); if(m>.01){ vec3 ch=texture2D(uRoom,ti).rgb; float l=max(ch.r,ch.g); ch+=vec3(1.,.82,.5)*smoothstep(.82,1.,l)*(.18+.16*sin(uT*(7.+float(i))+ti.x*90.)*n1(vec2(uT*3.,ti.x*40.))); c=mix(c,ch,m); } } } }
    c=grade(c); float ax=dot(q,vec2(.52,.85)); float beam=smoothstep(.45,.80,fbm(vec2(ax*26.+uD*2.,uT*.05)))*smoothstep(.30,-.16,q.x)*smoothstep(-.30,.04,q.y)*smoothstep(.34,.10,q.y); c+=vec3(1.,.90,.66)*beam*.16*uSun;
    float r=length((p-vec2(0.,uVP.y-.5+.045/max(uEnd-uD,.14)*1.))*vec2(1.,.8))*max(uEnd-uD,.14); c+=vec3(1.,.93,.78)*uSun*.22*exp(-r*5.5); return c; }`;
  const POND = `
  vec3 scene(vec2 p){ vec2 q=p-vec2(0.,uVP.y-.5); float sd; float z=room(q,sd); vec2 s; 
    if(sd==1.){ vec2 w=vec2((q.x*z+uC.x)*26.,(z+uD)*13.); float a=n1(w*vec2(.9,1.5)+vec2(uT*.35,uT*.55))-.5; float b=n1(w*vec2(2.3,3.8)-vec2(uT*.5,uT*.9))-.5; s=(q*z+uC)/(z+uD); float am=min(1.,z*1.3)*uWet; s+=vec2(a*.0042+b*.0020,a*.0078+b*.0036)/(z+uD)*am; vec3 c=texture2D(uRoom,tex(s)).rgb; c=grade(c); float gl=smoothstep(.72,.95,a+b*.5+.62); c+=vec3(1.,.97,.86)*gl*.16*smoothstep(.30,.0,abs(q.x))*uWet; return c; }
    s=(q*z+uC)/(z+uD); float lf=smoothstep(.02,.16,abs(s.x))*step(.5,abs(sd-1.)); s+=vec2(sin(uT*.8+s.y*22.+s.x*9.),cos(uT*.63+s.x*26.))*.0011*lf*(1.+1.5*step(0.,s.y)); vec3 c=grade(texture2D(uRoom,tex(s)).rgb);
    vec2 sp=p-vec2(.03,.30); float an=atan(sp.x,-sp.y); float ray=smoothstep(.42,.82,fbm(vec2(an*9.+uD*.6,uT*.035)))*smoothstep(.02,.20,length(sp))*smoothstep(.72,.22,length(sp)); c+=vec3(1.,.93,.72)*ray*.15*uSun; c+=vec3(1.,.95,.82)*.09*uSun*exp(-length(sp)*4.5); return c; }`;
  const MAIN = `
  void main(){ vec2 p=(uv-.5)*vec2(uA,1.); vec3 c=vec3(0.); 
    if(uOpen>.0005||uGate>.5) c=scene(p); 
    if(uPortal>.001){ float m=1.-uM; vec2 f=p*max(m,.02)+uCut; vec4 o=vec4(0.); float x=abs(p.x); float sg=p.x<0.?-1.:1.; float half_=uAI*.5;
      /* doors or gate, hung on their hinges */
      float hx=sg<0.?uDoor.x:uDoor.y; float th=uOpen*mix(1.72,1.45,uGate); float cs=cos(th),sn=sin(th); float den=cs+x*sn; float lw=hx; 
      if(den>.002){ float u=(hx-x*m)/den; if(u>=0.&&u<=lw){ float t=m+u*sn; float y=p.y*t+uCut.y; float v=(y-uDoor.w)/(uDoor.z-uDoor.w); if(v>0.&&v<1.){ vec4 tx=texture2D(uLeaf,vec2(u/lw,v)); float sh=mix(1.,.46,smoothstep(0.,1.2,th)); tx.rgb*=mix(sh,mix(1.,.8,uOpen),uGate); tx.rgb+=tx.a*vec3(1.,.93,.78)*(1.-uGate)*(.10*exp(-(lw-u)*40.)+.55*exp(-(lw-u)*14.)*smoothstep(.0,.25,uOpen)*(1.-uOpen)); o=tx; } } }
      if(uGate<.5&&o.a<.5&&uOpen<.0005) o=vec4(1.,.95,.84,1.);
      vec2 fu=vec2(.5+f.x/uAI,.5+f.y); vec4 fr=vec4(0.);
      if(abs(f.x)<half_&&abs(f.y)<.5) fr=texture2D(uFrame,fu);
      else if(uGate>.5){ vec2 k=vec2(abs(f.x),f.y); float ex=k.x-half_; fu=vec2(f.x<0.?ex/uAI:1.-ex/uAI,.5+clamp(f.y,-.498,.498)); fu.x=f.x<0.?min(fu.x,.22-abs(mod(ex/uAI,.44)-.22)+.0):max(fu.x,0.); float tt=mod(ex/uAI,.46); tt=tt>.23?.46-tt:tt; fu.x=f.x<0.?tt:1.-tt; fr=texture2D(uFrame,fu); fr=vec4(fr.rgb/max(fr.a,.01),1.); }
      else { float ex=(abs(f.x)-half_)/lw; float tt=fract(ex); if(mod(floor(ex),2.)>.5) tt=1.-tt; fr=texture2D(uLeaf,vec2(tt,clamp((f.y-uDoor.w)/(uDoor.z-uDoor.w),.002,.998))); fr.rgb*=.94; }
      o=vec4(fr.rgb+o.rgb*(1.-fr.a),fr.a+o.a*(1.-fr.a)); o.rgb=mix(o.rgb,pow(max(o.rgb,0.),vec3(.92))*1.03,1.);
      c=mix(c,c*(1.-o.a)+o.rgb,uPortal); 
      float gap=uGate>.5?0.:(1.-uOpen)*smoothstep(0.,.05,uOpen)+.35*(1.-smoothstep(0.,.05,uOpen)); float w=.010+.30*uOpen; c+=vec3(1.,.88,.62)*gap*uPortal*(exp(-x/w)*.55+.16*exp(-x*3.5)*smoothstep(0.,.1,uOpen));
      if(uGate>.5){ vec2 sp=p-vec2(.03,.13); float an=atan(sp.x,-sp.y); float ray=smoothstep(.40,.85,fbm(vec2(an*8.,uT*.05)))*smoothstep(.75,.05,length(sp)); c+=vec3(1.,.92,.70)*(ray*.16+.12*exp(-length(sp)*5.))*uPortal; } }
    float vg=smoothstep(1.25,.35,length((uv-.5)*vec2(1.,1.05))); c*=mix(.86,1.,vg); c=mix(c,vec3(1.,.985,.945),uWhite); c+=(h21(uv*vec2(913.,771.)+fract(uT))-.5)*.014; gl_FragColor=vec4(c,1.); }`;

  /* drifting petals or sunlit dust, drawn as points */
  const PV = `attribute vec4 s;uniform float uT,uA,uN,uSize,uFall,uD;varying vec4 vS;varying float vR;void main(){ float sp=.5+s.z; float y=fract(s.y-uT*uFall*sp+uD*.12*s.z); float x=fract(s.x+.05*sin(uT*.5*sp+s.w*40.)+uT*.008*(s.w-.3)); float z=.35+s.z*s.z*1.5; vec2 p=vec2((x*1.2-.6)*max(uA,.6),y*1.24-.62); gl_Position=vec4(p.x/uA*2.,p.y*2.,0.,1.); gl_PointSize=uSize*z*(.8+.4*s.w); vS=s; vR=uT*(.6+s.w)*(s.x>.5?1.:-1.)+s.y*20.; }`;
  const PF = `varying vec4 vS;varying float vR;uniform float uKind,uAmt,uT; void main(){ vec2 p=gl_PointCoord*2.-1.; if(uKind<.5){ float d=length(p); float a=exp(-d*d*5.)*smoothstep(1.,.6,d); a*=uAmt*(.35+.65*abs(sin(uT*.9+vS.w*30.))); gl_FragColor=vec4(vec3(1.,.90,.66)*a,0.); return; }
    float c=cos(vR),s=sin(vR); p=vec2(p.x*c-p.y*s,p.x*s+p.y*c); float fl=.45+.55*abs(sin(vR*.7+vS.x*9.)); p.y/=fl; p.x*=1.12; float w=.74*pow(max(0.,1.-p.x*p.x),.62)*(1.+.34*p.x); float e=abs(p.y)-w*.82; float notch=smoothstep(.16,.05,length(p-vec2(.94,0.))); float a=smoothstep(.06,-.05,e)*(1.-notch)*step(abs(p.x),1.); vec3 col=mix(vec3(1.,.97,.93),vec3(.98,.70,.76),clamp(vS.w*.75+.30*p.x,0.,1.)); if(vS.w>.86) col=vec3(.84,.77,.97); col*=.90+.16*p.y-.10*exp(-abs(p.y)*22.)*step(p.x,.6); a*=uAmt; gl_FragColor=vec4(col*a,a); }`;

  function noise() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), im = g.createImageData(64, 64); let s = 7; for (let i = 0; i < 4096; i++) { s = (s * 16807) % 2147483647; const v = s / 2147483647 * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; }

  window.World = function (canvas, img, cfg) {
    const G = window.GL(canvas); if (!G) return null; const gl = G.gl; let P, Q;
    try { P = G.program(COMMON + (cfg.kind === 'pond' ? POND : HALL) + MAIN); Q = G.program(PF, PV); } catch (e) { console.warn('3D scene disabled:', e.message); return null; }
    const T = { room: G.texture(img.room), clean: G.texture(img.clean || img.room), mask: G.texture(img.mask || null), leaf: G.texture(img.leaf), frame: G.texture(img.frame), noise: G.texture(noise(), { repeat: true }) };
    const seeds = new Float32Array(cfg.particles * 4).map(() => Math.random()), sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const S = { open: 0, walk: 0, portal: 1, pass: 0, white: 0, sun: 1, wet: 1, dust: 1, camX: 0, camY: 0, px: 0, py: 0 }; let q = 1;
    return {
      S, set quality(v) { q = v; },
      draw(t) {
        if (G.lost) return; G.fit(2, q); const a = canvas.width / canvas.height, wide = Card.clamp((a - .50) / .7, 0, 1); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
        G.draw(P, { uA: a, uT: t, uD: S.walk + wide * cfg.wideStart, uM: S.pass, uOpen: S.open, uWhite: S.white, uPortal: S.portal, uSun: S.sun, uWet: S.wet, uRise: cfg.rise, uC: [S.camX + S.px * .025 + Math.sin(t * .21) * .006, S.camY + S.py * .012 + Math.sin(t * .17) * .003], uVP: [.5, cfg.vp], uCut: [0, (cfg.vp - .5) * S.pass], uBox: cfg.box, uDoor: cfg.door, uEnd: cfg.end, uAI: cfg.ai, uGain: cfg.gain, uGate: cfg.kind === 'pond' ? 1 : 0, uRoom: T.room, uClean: T.clean, uMask: T.mask, uLeaf: T.leaf, uFrame: T.frame, uNoise: T.noise });
        if (S.dust > .01) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(Q.p); gl.bindBuffer(gl.ARRAY_BUFFER, sb); const l = gl.getAttribLocation(Q.p, 's'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); G.set(Q, { uT: t, uA: a, uSize: canvas.height / 844 * cfg.size, uFall: cfg.fall, uD: S.walk, uKind: cfg.kind === 'pond' ? 1 : 0, uAmt: S.dust }); gl.drawArrays(gl.POINTS, 0, Math.round(cfg.particles * (.5 + .5 * q))); gl.disable(gl.BLEND); }
      }
    };
  };
})();
