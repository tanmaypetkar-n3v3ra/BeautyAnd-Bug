(() => {
  "use strict";

  /* =========================================================
     1. SCROLL GRADIENT REVEAL (Vanilla WebGL Rising Hill)
     ========================================================= */
  function initScrollGradientReveal() {
    const track = document.getElementById("sgr-track");
    const stage = document.getElementById("sgr-stage");
    const canvas = document.getElementById("sgr-canvas");
    const fallback = document.getElementById("sgr-fallback");
    const beforeEl = document.getElementById("sgr-before");
    const afterEl = document.getElementById("sgr-after");
    if (!track || !stage || !canvas) return;

    const MAX_COLORS = 8;
    const colorList = ["#090014", "#2D1450", "#A855F7", "#FF3CAC", "#00F5FF", "#160022"];
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const smooth = (a, b, v) => {
      const t = clamp01((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const revealOf = (raw) => clamp01(raw / 0.85);
    const toRGB = (hex) => {
      const n = parseInt(hex.replace("#", ""), 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    };

    const VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";
    const FRAG = `
      precision highp float;
      uniform vec2 uRes;
      uniform float uP;
      uniform vec3 uCol[${MAX_COLORS}];
      uniform float uCount;
      uniform float uAmp;
      uniform float uWidth;
      uniform float uCenter;
      uniform float uBand;
      uniform float uGrain;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec3 ramp(float t){
        float seg = t * (uCount - 1.0);
        vec3 c = uCol[0];
        for (int i = 1; i < ${MAX_COLORS}; i++) {
          if (float(i) < uCount) {
            float k = clamp(seg - float(i - 1), 0.0, 1.0);
            c = mix(c, uCol[i], k);
          }
        }
        return c;
      }
      void main(){
        vec2 uv = gl_FragCoord.xy / uRes;
        float p = clamp(uP, 0.0, 1.0);
        float g = clamp(p / 0.5, 0.0, 1.0);
        float grow = 1.0 - (1.0 - g) * (1.0 - g);
        float rise = p * p * (3.0 - 2.0 * p);
        rise = pow(rise, 1.35);
        float aspect = uRes.x / uRes.y;
        float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);
        float a = (uv.x - uCenter) / max(w, 0.01);
        float bell = exp(-a * a);
        float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;
        float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        vec3 col = ramp(t);
        col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    let gl = null;
    let u = {};
    try {
      const ctx = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
      if (ctx) {
        const compile = (type, src) => {
          const sh = ctx.createShader(type);
          if (!sh) return null;
          ctx.shaderSource(sh, src);
          ctx.compileShader(sh);
          if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
            ctx.deleteShader(sh);
            return null;
          }
          return sh;
        };
        const vs = compile(ctx.VERTEX_SHADER, VERT);
        const fs = compile(ctx.FRAGMENT_SHADER, FRAG);
        const prog = vs && fs ? ctx.createProgram() : null;
        if (vs && fs && prog) {
          ctx.attachShader(prog, vs);
          ctx.attachShader(prog, fs);
          ctx.linkProgram(prog);
          if (ctx.getProgramParameter(prog, ctx.LINK_STATUS)) {
            ctx.useProgram(prog);
            const buf = ctx.createBuffer();
            ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
            ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
            const loc = ctx.getAttribLocation(prog, "aPos");
            ctx.enableVertexAttribArray(loc);
            ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
            ["uRes", "uP", "uCol", "uCount", "uAmp", "uWidth", "uCenter", "uBand", "uGrain"].forEach((n) => {
              u[n] = ctx.getUniformLocation(prog, n);
            });
            gl = ctx;
          }
        }
      }
    } catch {
      gl = null;
    }

    if (!gl && fallback) {
      canvas.style.display = "none";
      fallback.style.display = "block";
    }

    const colors = new Float32Array(MAX_COLORS * 3);
    colorList.forEach((c, i) => colors.set(toRGB(c), i * 3));
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let shown = 0;
    let target = 0;
    let raf = 0;
    let visible = true;

    const draw = () => {
      const reveal = revealOf(shown);
      if (!gl) {
        if (fallback) fallback.style.opacity = String(reveal);
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.uRes, w, h);
      gl.uniform1f(u.uP, reveal);
      gl.uniform3fv(u.uCol, colors);
      gl.uniform1f(u.uCount, colorList.length);
      gl.uniform1f(u.uAmp, 0.58);
      gl.uniform1f(u.uWidth, 0.28);
      gl.uniform1f(u.uCenter, 0.5);
      gl.uniform1f(u.uBand, 0.36);
      gl.uniform1f(u.uGrain, 4.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const moveText = () => {
      const reveal = revealOf(shown);
      const out = smooth(0.12, 0.45, reveal);
      const inn = smooth(0.76, 1.0, reveal);
      if (beforeEl) {
        beforeEl.style.opacity = String(1 - out);
        beforeEl.style.transform = `translate(-50%, -50%) translateY(${-out * 22}px)`;
      }
      if (afterEl) {
        afterEl.style.opacity = String(inn);
        afterEl.style.transform = `translate(-50%, -50%) translateY(${(1 - inn) * 22}px)`;
      }
    };

    const read = () => {
      const rect = track.getBoundingClientRect();
      const total = rect.height - stage.offsetHeight;
      target = total > 0 ? clamp01(-rect.top / total) : 0;
    };

    const tick = () => {
      raf = 0;
      const k = mq && mq.matches ? 1 : 1 - 0.14 * 0.9;
      const diff = target - shown;
      shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
      draw();
      moveText();
      if (shown !== target) raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!visible) return;
      read();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
      }).observe(track);
    }

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      gl = null;
      canvas.style.display = "none";
      if (fallback) fallback.style.display = "block";
    });

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    read();
    shown = target;
    tick();
  }

  /* =========================================================
     2. CARD DEAL VICTORY SHOWCASE (Replaces Frosted Folder)
     ========================================================= */
  function initVictoryCardDeal() {
    const mount = document.getElementById("victory-card-deal-mount");
    const victoryScreen = document.getElementById("victory-screen");
    const resetBtn = document.getElementById("reset-chaos-btn");
    if (!mount || !victoryScreen) return;

    const readStats = () => ({
      popups: (document.getElementById("final-popups") || {}).textContent || "3",
      cookies: (document.getElementById("final-cookies") || {}).textContent || "5",
      escapes: (document.getElementById("final-escapes") || {}).textContent || "3",
      emails: (document.getElementById("final-emails") || {}).textContent || "47",
      bot: (document.getElementById("final-bot") || {}).textContent || "0%",
      rage: (document.getElementById("final-rage") || {}).textContent || "0%"
    });

    const render = () => {
      const s = readStats();
      mount.innerHTML = `
        <div class="cd-stage" id="cd-stage">
          <div class="cd-bloom" aria-hidden="true"></div>
          <div class="cd-pointer-light" aria-hidden="true"></div>
          <p class="cd-hero-line">Four Battles, Cleared. Point at the Grid.</p>
          <div class="cd-grid">
            <article class="cd-card" style="--from-x:-90px;--ry:-44deg;--rz:-16deg;--delay:40ms;">
              <div class="cd-card-top">
                <span class="cd-card-title">Cookies</span>
                <span class="cd-card-badge">01</span>
              </div>
              <div class="cd-card-val">${s.cookies} Rejected</div>
              <div class="cd-card-line">Zero real tracking cookies stored.</div>
            </article>
            <article class="cd-card" style="--from-x:90px;--ry:44deg;--rz:16deg;--delay:150ms;">
              <div class="cd-card-top">
                <span class="cd-card-title">Popups</span>
                <span class="cd-card-badge">02</span>
              </div>
              <div class="cd-card-val">${s.popups} Defeated</div>
              <div class="cd-card-line">Survived ${s.escapes} swapped escape attempts.</div>
            </article>
            <article class="cd-card" style="--from-x:-90px;--ry:-40deg;--rz:-14deg;--delay:260ms;">
              <div class="cd-card-top">
                <span class="cd-card-title">HelpBot</span>
                <span class="cd-card-badge">03</span>
              </div>
              <div class="cd-card-val">Dave Won</div>
              <div class="cd-card-line">Human support unlocked (${s.bot} bot frustration).</div>
            </article>
            <article class="cd-card" style="--from-x:90px;--ry:40deg;--rz:14deg;--delay:370ms;">
              <div class="cd-card-top">
                <span class="cd-card-title">Victory</span>
                <span class="cd-card-badge">04</span>
              </div>
              <div class="cd-card-val">${s.emails} Avoided</div>
              <div class="cd-card-line">Peak rage meter: ${s.rage}. Inbox is free.</div>
            </article>
          </div>
          <button type="button" class="cd-redeal-btn" id="cd-redeal-btn">DEAL CARDS AGAIN</button>
        </div>
      `;

      const stage = mount.querySelector("#cd-stage");
      const light = mount.querySelector(".cd-pointer-light");
      const redealBtn = mount.querySelector("#cd-redeal-btn");

      const deal = () => {
        stage.classList.remove("dealt");
        void stage.offsetWidth;
        requestAnimationFrame(() => stage.classList.add("dealt"));
      };

      stage.addEventListener("pointermove", (e) => {
        const rect = stage.getBoundingClientRect();
        light.style.setProperty("--gx", `${(e.clientX - rect.left).toFixed(1)}px`);
        light.style.setProperty("--gy", `${(e.clientY - rect.top).toFixed(1)}px`);
      });

      redealBtn.addEventListener("click", deal);
      setTimeout(deal, 80);
    };

    if (window.MutationObserver) {
      new MutationObserver(() => {
        if (!victoryScreen.hidden) render();
      }).observe(victoryScreen, { attributes: true, attributeFilter: ["hidden"] });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const stage = mount.querySelector("#cd-stage");
        if (stage) stage.classList.remove("dealt");
      });
    }

    if (!victoryScreen.hidden) render();
  }

  initScrollGradientReveal();
  initVictoryCardDeal();
})();
