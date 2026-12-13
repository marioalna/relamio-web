(function() {
  const D = window.RDATA;
  const R = window.R2 = {};
  const byId = R.byId = Object.fromEntries(D.dishes.map((d) => [d.id, d]));
  R.ids = D.dishes.map((d) => d.id);
  R.SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></g></svg>';
  R.MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.2 14.9A8.6 8.6 0 0 1 9.1 3.8a8.6 8.6 0 1 0 11.1 11.1z"/></svg>';
  R.reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  R.wait = (ms) => new Promise((r) => setTimeout(r, R.reduce() ? 0 : ms));
  R.eur = (v) => v.toFixed(2).replace(".", ",") + " €";
  R.img = (id) => `/img/${id}.jpg`;
  R.min = (m) => {
    m = Math.round(m);
    const h = Math.floor(m / 60), r = m % 60;
    return (h ? h + " h" : "") + (h && r ? " " : "") + (r || !h ? r + " min" : "");
  };
  R.DAYS = ["Lun", "Mar", "Mié", "Jue"];
  const COVER = [3, 3, 2];
  R.PAIR = {
    "pollo-salsa-almendras-arroz": ["lentejas-estofadas-verduras", "lasana-verduras"],
    "lentejas-estofadas-verduras": ["pollo-salsa-almendras-arroz", "lasana-verduras"],
    "albondigas-tomate": ["lentejas-estofadas-verduras", "pisto-huevo"],
    "curry-garbanzos-coco": ["pollo-salsa-almendras-arroz", "lasana-verduras"],
    "lasana-verduras": ["lentejas-estofadas-verduras", "pollo-salsa-almendras-arroz"],
    "pisto-huevo": ["curry-garbanzos-coco", "albondigas-tomate"]
  };
  R.week = (first) => [first, ...R.PAIR[first]];
  R.slots = (picks) => {
    const [a, b, c] = picks;
    return [a, b, b, a, a, c, b, c];
  };
  R.list = (picks) => {
    const need = {};
    picks.forEach((id, i) => {
      for (const [ing, g] of Object.entries(byId[id].g)) need[ing] = (need[ing] || 0) + g * COVER[i] * 2;
    });
    const items = Object.entries(need).map(([id, g]) => {
      const x = D.ings[id];
      if (!x.price) return { n: x.n, cost: 0 };
      if (x.loose) return { n: x.n, cost: g / 1e3 * x.price };
      return { n: x.n, cost: Math.ceil(g / x.pack) * x.price };
    }).sort((a, b) => b.cost - a.cost);
    return { items, total: items.reduce((s, i) => s + i.cost, 0) };
  };
  R.STEPS = {
    // short, shown steps (the app has the full recipe)
    "pollo-salsa-almendras-arroz": ["Dora el pollo", "Pollo"],
    "lentejas-estofadas-verduras": ["Pica la verdura", "Lentejas"],
    "albondigas-tomate": ["Forma las albóndigas", "Albóndigas"],
    "curry-garbanzos-coco": ["Sofríe las especias", "Curry"],
    "lasana-verduras": ["Monta la lasaña", "Lasaña"],
    "pisto-huevo": ["Pocha la verdura", "Pisto"]
  };
  const OVEN = /* @__PURE__ */ new Set(["lasana-verduras"]);
  R.plan = (picks) => {
    const ds = picks.map((id) => byId[id]);
    const oven = ds.find((d) => OVEN.has(d.id));
    const order = ds.filter((d) => d !== oven).concat(oven ? [oven] : []);
    let f = 0;
    return {
      mins: ds.reduce((s, d) => s + d.active, 0) + 20,
      order: order.map((d) => ({ d, where: OVEN.has(d.id) ? "ov" : f++ === 0 ? "f1" : f === 2 ? "f2" : "ov", prep: R.STEPS[d.id][0], name: R.STEPS[d.id][1], heat: Math.max(10, d.t - d.active) }))
    };
  };
  const sim = (k, c) => {
    let x = 0, v = 0;
    const out = [0];
    for (let i = 1; i < 240; i++) {
      for (let s = 0; s < 4; s++) {
        const a = -k * (x - 1) - c * v;
        v += a / 240;
        x += v / 240;
      }
      out.push(+x.toFixed(3));
      if (i > 12 && Math.abs(x - 1) < 2e-3 && Math.abs(v) < 0.02) break;
    }
    out[out.length - 1] = 1;
    return out;
  };
  const hasLinear = window.CSS && CSS.supports("transition-timing-function", "linear(0, 1)");
  const mk = (k, c, fb) => {
    const o = sim(k, c);
    return hasLinear ? { easing: `linear(${o.join(",")})`, duration: Math.round((o.length - 1) / 60 * 1e3) } : fb;
  };
  R.S = {
    snap: mk(420, 30, { easing: "cubic-bezier(.2,.9,.3,1.02)", duration: 380 }),
    bouncy: mk(260, 15, { easing: "cubic-bezier(.34,1.56,.64,1)", duration: 600 }),
    wobbly: mk(180, 10, { easing: "cubic-bezier(.34,1.8,.64,1)", duration: 800 }),
    soft: mk(120, 20, { easing: "cubic-bezier(.25,.8,.3,1)", duration: 700 })
  };
  const rs = document.documentElement.style;
  rs.setProperty("--spring", R.S.bouncy.easing);
  rs.setProperty("--spring-d", R.S.bouncy.duration + "ms");
  rs.setProperty("--snap", R.S.snap.easing);
  rs.setProperty("--snap-d", R.S.snap.duration + "ms");
  R.go = (el, frames, s = "bouncy", o = {}) => {
    const last = Object.fromEntries(Object.entries(frames[frames.length - 1]).filter(([k]) => k !== "offset" && k !== "easing"));
    if (!el) return Promise.resolve();
    if (R.reduce()) {
      Object.assign(el.style, last);
      return Promise.resolve();
    }
    const sp = typeof s === "string" ? R.S[s] : s;
    const a = el.animate(frames, Object.assign({ duration: sp.duration, easing: sp.easing, fill: "both" }, o));
    return a.finished.then(() => {
      try {
        a.commitStyles();
      } catch (e) {
        Object.assign(el.style, last);
      }
      a.cancel();
    }, () => {
    });
  };
  R.count = (el, to, ms = 900, fmt = R.eur) => new Promise((res) => {
    if (R.reduce()) {
      el.textContent = fmt(to);
      return res();
    }
    const t0 = performance.now();
    const f = (t) => {
      const p = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e);
      p < 1 ? requestAnimationFrame(f) : res();
    };
    requestAnimationFrame(f);
  });
  R.fly = (a, b, o = {}) => {
    if (R.reduce()) return Promise.resolve();
    const f = document.createElement("div");
    f.className = "r2-fly " + (o.cls || "");
    if (o.img) f.innerHTML = `<img src="${R.img(o.img)}" alt="">`;
    Object.assign(f.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" });
    document.body.appendChild(f);
    const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const sx = a.width / b.width, sy = a.height / b.height, rot = o.rot ?? Math.random() * 36 - 18, arc = o.arc ?? -60;
    return f.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy}) rotate(${o.rot0 || 0}deg)` },
      { transform: `translate(${dx * 0.4}px,${dy * 0.4 + arc}px) scale(${(sx + 1) / 2 * 1.08},${(sy + 1) / 2 * 1.08}) rotate(${rot}deg)`, offset: 0.55 },
      { transform: "none" }
    ], { duration: o.dur || 620, delay: o.delay || 0, easing: o.easing || "cubic-bezier(.3,.7,.35,1.12)", fill: "backwards" }).finished.then(() => {
      o.keep || f.remove();
      return f;
    });
  };
  R.burst = (x, y, n = 28, spread = 1) => {
    if (R.reduce()) return;
    const cols = ["#FFC933", "#D63A1F", "#FFF8EE", "#FFC933", "g"];
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      const c = cols[i % cols.length];
      p.className = "r2-conf" + (c === "g" ? " g" : "");
      if (c !== "g") p.style.background = c;
      if (i % 3 === 0) p.style.borderRadius = "50%";
      Object.assign(p.style, { left: x + "px", top: y + "px" });
      document.body.appendChild(p);
      const ang = (-90 + (Math.random() * 150 - 75)) * Math.PI / 180, sp = (110 + Math.random() * 170) * spread;
      const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp, r = Math.random() * 720 - 360;
      p.animate([
        { transform: "translate(-50%,-50%) scale(.4)" },
        { transform: `translate(${dx}px,${dy}px) rotate(${r / 2}deg) scale(1)`, offset: 0.35 },
        { transform: `translate(${dx * 1.25}px,${dy + 300}px) rotate(${r}deg) scale(.9)`, opacity: 0 }
      ], { duration: 1300 + Math.random() * 500, easing: "cubic-bezier(.15,.6,.35,1)" }).finished.then(() => p.remove());
    }
  };
  R.cardHTML = (d) => `<div class="rc-photo"><img src="${R.img(d.id)}" alt="" draggable="false"><span class="rc-idx"><i class="sun">${R.SUN}</i><i class="moon">${R.MOON}</i></span></div>
      <div class="rc-name">${d.n}</div>
      <div class="rc-meta"><span><b>${R.eur(d.cost)}</b> por ración</span><span>${d.t} min</span></div>`;
  R.deck = (root, opts) => {
    const o = Object.assign({ order: R.ids, keep: false, buttons: true, onPick() {
    } }, opts);
    root.classList.add("d2");
    root.innerHTML = `<div class="d2-stage"><div class="d2-cards"></div></div>${o.buttons ? '<div class="d2-acts"><button type="button" class="d2-no">No</button><button type="button" class="d2-yes">¡Esa!</button></div>' : ""}`;
    const cards = root.querySelector(".d2-cards");
    let deck, busy = false, hintT, hints = 0;
    const stamp = (st, dx) => {
      st.textContent = dx > 0 ? "¡Esa!" : "No";
      st.className = "rc-stamp " + (dx > 0 ? "yes" : "no");
      st.style.opacity = Math.min(Math.abs(dx) / 90, 1);
    };
    function render(enter) {
      cards.innerHTML = deck.slice(0, 3).map((id, i) => `<article class="rc ${i ? "rc-back" : "rc-top"}" style="--i:${i}">${i ? "" : R.cardHTML(byId[id])}<span class="rc-stamp" aria-hidden="true"></span></article>`).reverse().join("");
      const top = cards.querySelector(".rc-top");
      drag(top);
      if (enter) R.go(top, [{ transform: "translateY(9px) scale(.96)" }, { transform: "none" }], "bouncy");
    }
    function drag(card) {
      let x0 = null, y0, dx = 0, dy = 0, pid, lt, lx, vx = 0;
      const st = card.querySelector(".rc-stamp");
      card.addEventListener("pointerdown", (e) => {
        if (busy) return;
        x0 = lx = e.clientX;
        y0 = e.clientY;
        dx = dy = vx = 0;
        lt = e.timeStamp;
        pid = e.pointerId;
        card.setPointerCapture(pid);
        card.classList.add("is-drag");
        stopHint();
      });
      card.addEventListener("pointermove", (e) => {
        if (x0 === null || e.pointerId !== pid) return;
        dx = e.clientX - x0;
        dy = e.clientY - y0;
        const dt = e.timeStamp - lt;
        if (dt > 0) vx = 0.7 * ((e.clientX - lx) / dt) + 0.3 * vx;
        lx = e.clientX;
        lt = e.timeStamp;
        card.style.transform = `translate(${dx}px,${dy * 0.25}px) rotate(${dx / 14}deg)`;
        stamp(st, dx);
      });
      const end = () => {
        if (x0 === null) return;
        x0 = null;
        card.classList.remove("is-drag");
        if (dx > 90 || vx > 0.45 && dx > 24) decide(true, vx);
        else if (dx < -90 || vx < -0.45 && dx < -24) decide(false, vx);
        else {
          const from = card.style.transform || "none";
          card.style.transform = "";
          R.go(card, [{ transform: from }, { transform: "none" }], "bouncy");
          R.go(st, [{ opacity: st.style.opacity || 0 }, { opacity: 0 }], "snap");
        }
      };
      card.addEventListener("pointerup", end);
      card.addEventListener("pointercancel", end);
    }
    async function decide(yes, v = 0) {
      if (busy) return;
      busy = true;
      stopHint();
      const card = cards.querySelector(".rc-top"), id = deck[0], st = card.querySelector(".rc-stamp");
      stamp(st, yes ? 120 : -120);
      const rect = card.getBoundingClientRect();
      deck.shift();
      if (!yes) deck.push(id);
      if (yes && o.keep) {
        await o.onPick(id, rect, card);
        return;
      }
      if (!R.reduce()) {
        const from = card.style.transform || "none";
        if (from === "none") await card.animate([{ transform: "none" }, { transform: `translateX(${yes ? 30 : -30}px) rotate(${yes ? 4 : -4}deg)` }], { duration: 140, easing: "ease-out", fill: "forwards" }).finished;
        await card.animate(
          [{ transform: card.style.transform || `translateX(${yes ? 30 : -30}px) rotate(${yes ? 4 : -4}deg)` }, { transform: `translate(${yes ? 125 : -125}vw,-6vh) rotate(${yes ? 28 : -28}deg)` }],
          { duration: Math.max(240, 460 - Math.abs(v) * 160), easing: "cubic-bezier(.3,.5,.45,1)", fill: "forwards" }
        ).finished;
      }
      if (yes) {
        card.style.visibility = "hidden";
        await o.onPick(id, rect, card);
      } else {
        render(true);
        busy = false;
      }
    }
    function stopHint() {
      clearTimeout(hintT);
    }
    function hint() {
      stopHint();
      if (R.reduce() || hints > 2) return;
      hintT = setTimeout(() => {
        const c = cards.querySelector(".rc-top");
        if (!c || busy) return;
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) {
          hint();
          return;
        }
        hints++;
        const st = c.querySelector(".rc-stamp");
        st.textContent = "¡Esa!";
        st.className = "rc-stamp yes";
        c.animate([{ transform: "none" }, { transform: "translateX(38px) rotate(6deg)", offset: 0.3 }, { transform: "translateX(38px) rotate(6deg)", offset: 0.55 }, { transform: "none" }], { duration: 1400, easing: "ease-in-out" });
        st.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.3 }, { opacity: 0.95, offset: 0.55 }, { opacity: 0 }], { duration: 1400 });
        hint();
      }, hints ? 5200 : 1100);
    }
    const api = {
      reset(order) {
        deck = (order || o.order).slice();
        busy = false;
        hints = 0;
        render();
        hint();
      },
      swipe: (yes) => decide(yes),
      get busy() {
        return busy;
      }
    };
    if (o.buttons) {
      root.querySelector(".d2-no").onclick = () => decide(false);
      root.querySelector(".d2-yes").onclick = () => decide(true);
    }
    root.tabIndex = -1;
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") decide(false);
      if (e.key === "ArrowRight") decide(true);
    });
    api.reset();
    return api;
  };
  R.board = (root) => {
    root.classList.add("b2");
    root.innerHTML = `<div class="b2-days">${R.DAYS.map((d) => `<b>${d}</b>`).join("")}</div>
      <div class="b2-grid">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<div class="b2-s" data-s="${i}"><i class="b2-ic">${i % 2 ? R.MOON : R.SUN}</i><div class="b2-in"><span class="b2-back"></span><span class="b2-front"><img alt=""></span></div></div>`).join("")}</div>`;
    const S = [...root.querySelectorAll(".b2-s")];
    return {
      el: root,
      slots: S,
      set(picks) {
        const g = R.slots(picks);
        S.forEach((s, i) => {
          s.querySelector("img").src = R.img(g[i]);
          s.dataset.id = g[i];
        });
        return g;
      },
      clear() {
        S.forEach((s) => s.classList.remove("is-down", "is-up"));
      },
      fill() {
        S.forEach((s) => s.classList.add("is-down", "is-up"));
      },
      async deal(src, o = {}) {
        if (R.reduce()) {
          S.forEach((s) => s.classList.add("is-down"));
          return;
        }
        await Promise.all(S.map((s, i) => R.fly(src(i), s.getBoundingClientRect(), { delay: i * (o.stagger || 70), dur: o.dur, arc: o.arc, cls: o.cls }).then(() => {
          s.classList.add("is-down");
          R.go(s, [{ transform: "scale(1.14)" }, { transform: "none" }], "wobbly");
        })));
      },
      async drop(o = {}) {
        for (const s of S) {
          s.classList.add("is-down");
          R.go(s, [{ transform: "translateY(-14px) scale(1.2)", opacity: 0 }, { transform: "none", opacity: 1 }], "bouncy");
          await R.wait(o.stagger || 45);
        }
      },
      async flip(o = {}) {
        for (const s of S) {
          s.classList.add("is-up");
          await R.wait(o.stagger || 70);
        }
        await R.wait(250);
      }
    };
  };
  R.cook = (root, opts) => {
    const o = Object.assign({ places: ["Fuego 1", "Fuego 2", "Horno"] }, opts);
    root.classList.add("c2");
    root.innerHTML = `<div class="c2-head"><span class="c2-day">Domingo</span><b class="c2-clock">0 min</b></div>
      <div class="c2-now"><span class="c2-step">&nbsp;</span></div>
      <div class="c2-kit">${["f1", "f2", "ov"].map((k, i) => `<div class="c2-spot" data-k="${k}"><div class="c2-ring"><img alt=""></div><span class="c2-t"></span><em>${o.places[i]}</em></div>`).join("")}</div>`;
    const stepEl = root.querySelector(".c2-step"), clock = root.querySelector(".c2-clock");
    const spot = (k) => root.querySelector(`[data-k="${k}"]`);
    let tok = 0, live = [];
    const loop = () => {
      const now = performance.now();
      live = live.filter((x) => {
        const p = Math.min((now - x.t0) / x.dur, 1);
        x.el.style.setProperty("--p", p);
        x.t.textContent = `${Math.max(0, Math.ceil(x.heat * (1 - p)))}'`;
        if (p >= 1) x.el.classList.add("is-ok");
        return p < 1;
      });
      if (live.length) requestAnimationFrame(loop);
    };
    const say = async (t) => {
      stepEl.textContent = t;
      await R.go(stepEl, [{ transform: "translateY(40%)", opacity: 0, filter: "blur(4px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], "snap");
    };
    return {
      reset() {
        tok++;
        live = [];
        root.classList.remove("is-end");
        root.querySelectorAll(".c2-spot").forEach((s) => {
          s.className = "c2-spot";
          s.style.setProperty("--p", 0);
          s.querySelector(".c2-t").textContent = "";
        });
        stepEl.innerHTML = "&nbsp;";
        clock.textContent = "0 min";
      },
      fill(picks) {
        this.reset();
        const P = R.plan(picks);
        P.order.forEach((it) => {
          const s = spot(it.where);
          s.classList.add("is-on", "is-ok");
          s.style.setProperty("--p", 1);
          s.querySelector("img").src = R.img(it.d.id);
          s.querySelector(".c2-t").textContent = "0'";
        });
        stepEl.textContent = "A los tuppers";
        clock.textContent = R.min(P.mins);
        root.classList.add("is-end");
      },
      async play(picks, sp = 1) {
        this.reset();
        const my = tok, P = R.plan(picks);
        if (R.reduce()) return this.fill(picks);
        const n = P.order.length, dur = (n * 1500 + 900) * sp;
        R.count(clock, P.mins, dur, R.min);
        for (let i = 0; i < n; i++) {
          const it = P.order[i];
          if (my !== tok) return;
          say(it.prep);
          await R.wait(800 * sp);
          if (my !== tok) return;
          const s = spot(it.where);
          s.querySelector("img").src = R.img(it.d.id);
          s.classList.add("is-on");
          R.go(s.querySelector(".c2-ring"), [{ transform: "scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], "wobbly");
          live.push({ el: s, t: s.querySelector(".c2-t"), heat: it.heat, t0: performance.now(), dur: dur - (i * 1500 + 800) * sp });
          if (live.length === 1) requestAnimationFrame(loop);
          say(`${it.name}, al ${it.where === "ov" ? "horno" : "fuego"}`);
          await R.wait(700 * sp);
        }
        if (my !== tok) return;
        await R.wait(Math.max(0, dur - n * 1500 * sp - 100));
        if (my !== tok) return;
        root.classList.add("is-end");
        say("A los tuppers");
        return P;
      }
    };
  };
  R.ticket = (root, opts) => {
    const o = Object.assign({ n: 4 }, opts);
    root.classList.add("t2");
    let total = 0;
    return {
      el: root,
      set(picks) {
        const L = R.list(picks), top = L.items.slice(0, o.n);
        total = L.total;
        root.innerHTML = `<p class="t2-h"><b>Tu compra</b><span>para 2 · 4 días</span></p>
          ${top.map((i) => `<p class="t2-i"><span>${i.n}</span><span>${R.eur(i.cost)}</span></p>`).join("")}
          <p class="t2-more">y ${L.items.length - top.length} productos más</p>
          <p class="t2-t"><span>Precios de supermercado</span><b>${R.eur(total)}</b></p>`;
        return L;
      },
      async print(o2 = {}) {
        const tot = root.querySelector(".t2-t b");
        if (R.reduce()) return;
        tot.textContent = R.eur(0);
        R.go(root, [{ clipPath: "inset(0 0 100% 0)", transform: "translateY(-14px)" }, { clipPath: "inset(0 0 0% 0)", transform: "none" }], "soft");
        const ls = [...root.querySelectorAll(".t2-i,.t2-more")];
        ls.forEach((l, i) => R.go(l, [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], "snap", { delay: 120 + i * 90 }));
        await R.wait(150 + ls.length * 90);
        await R.count(tot, total, o2.ms || 800);
        R.go(tot, [{ transform: "scale(1.25)" }, { transform: "none" }], "wobbly");
      },
      get total() {
        return total;
      }
    };
  };
  R.badge = `<a class="badge" href="${RL.store()}" data-store><img src="/img/app-store-badge.svg" alt="Descargar en el App Store" width="120" height="40"></a>`;
  R.visible = (el, f, th = 0.35) => {
    let on = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting !== on) {
        on = e.isIntersecting;
        f(on);
      }
    }, { threshold: th }).observe(el);
  };
  addEventListener("DOMContentLoaded", () => {
    // On Android there is no app yet: the dock offers "Avísame" (jumps to the form), the close shows the form.
    document.querySelectorAll("[data-badge]").forEach((e) => e.outerHTML = !RL.android ? R.badge : e.closest(".dock") ? '<a class="wl-pill" href="#android">Avísame</a>' : '<div data-wl id="android"></div>');
    RL.mount();
  });
})();
