(function() {
  const { byId, img, wait, go, eur } = R2, R = window.R13 = {};
  const short = (id) => (R2.STEPS[id] || [, byId[id].n])[1];
  const DAYS = ["Lun", "Mar", "Mié", "Jue"];
  const g = R2.slots(R5.WEEK);
  const COOK = R5.WEEK.filter((id) => id !== "lasana-verduras");
  const P = R2.plan(COOK);
  const L = R6.list(R5.WEEK, "mercadona"), items = L.items.filter((i) => i.cost > 0).sort((a, b) => b.cost - a.cost).slice(0, 5);
  const STATUS = `<div class="p13-st"><b>9:41</b><span><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2.5" width="3" height="9.5" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2"/><rect x="23.5" y="4" width="1.8" height="4" rx=".9" opacity=".4"/></svg></span></div>`;
  const RANGE = (() => {
    const d = /* @__PURE__ */ new Date(), m = new Date(d);
    m.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    const t = new Date(m);
    t.setDate(m.getDate() + 3);
    const M = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
    return m.getMonth() === t.getMonth() ? `${m.getDate()} – ${t.getDate()} ${M[t.getMonth()]}` : `${m.getDate()} ${M[m.getMonth()]} – ${t.getDate()} ${M[t.getMonth()]}`;
  })();
  const week = () => `<div class="pg pg-w"><p class="k13">${RANGE}</p><h3>Tu semana</h3>
    <div class="w13">${DAYS.map((d, i) => `<div class="w13-d"><b>${d}</b>${[0, 1].map((m) => {
    const id = g[i * 2 + m];
    return `<div class="w13-m"><img src="${img(id)}" alt=""><i>${m ? R2.MOON : R2.SUN}</i><span>${short(id)}</span></div>`;
  }).join("")}</div>`).join("")}</div></div>`;
  const [CA, CB] = COOK;
  const STEPS = [
    { t: R2.STEPS[CA][0], id: CA, f: 0, tm: 8 },
    { t: R2.STEPS[CB][0], id: CB, f: -1, sub: "Mientras se hace" },
    { t: short(CB) + " al fuego", id: CB, f: 1, tm: 25 },
    { t: "¡Listo! 6 comidas", done: true }
  ];
  const cook = () => `<div class="pg pg-c"><p class="k13">Domingo</p><h3>A cocinar</h3>
    <div class="c13-bar">${STEPS.map(() => "<i></i>").join("")}</div>
    <div class="c13-fire">${[CA, CB].map((id, k) => `<div class="c13-f" data-f="${k}"><span><img src="${img(id)}" alt=""></span><small>Fuego ${k + 1}</small></div>`).join("")}</div>
    <div class="c13-card"><p class="c13-sub"></p><p class="c13-step"></p><p class="c13-tups">${[CA, CA, CA, CB, CB, CB].map((id) => `<img src="${img(id)}" alt="">`).join("")}</p><p class="c13-tm"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/></svg><b></b></p></div></div>`;
  const pack = (i) => {
    const p = RDATA.ings[i.id].by.mercadona;
    if (!p) return "";
    const n = Math.round(i.cost / p[1]), w = p[0] >= 1e3 ? (p[0] / 1e3).toString().replace(".", ",") + " kg" : p[0] + " g";
    return n > 1 ? `${n} × ${w}` : w;
  };
  const list = (n = 3) => `<div class="pg pg-l"><p class="k13"><img src="/img/super/mercadona.svg" alt="Mercadona"></p><h3>La compra</h3>
    <div class="l13">${items.slice(0, n).map((i) => `<p><i></i><span>${i.n}<small>${pack(i)}</small></span><b>${eur(i.cost)}</b></p>`).join("")}<p class="l13-more">y ${L.items.length - n} productos más</p></div>
    <div class="l13-tot"><span>Total</span><b>${eur(L.total)}</b></div></div>`;
  const TABS = [["Semana", '<path d="M4 6h16M4 12h16M4 18h10"/>'], ["Cocina", '<path d="M5 11h14v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 11h18M9 7c0-1.5 1-2 1-3m4 3c0-1.5 1-2 1-3"/>'], ["Compra", '<path d="M5 7h14l-1.3 10.5a2 2 0 0 1-2 1.5H8.3a2 2 0 0 1-2-1.5zM9 7a3 3 0 0 1 6 0"/>']];
  const device = (inner) => `<div class="d13"><i class="d13-b1"></i><i class="d13-b2"></i><i class="d13-b3"></i><div class="d13-s"><i class="d13-isl"></i>${STATUS}${inner}<i class="d13-glare"></i></div></div>`;
  const playCook = async (pg, alive) => {
    const bar = [...pg.querySelectorAll(".c13-bar i")], fs = [...pg.querySelectorAll(".c13-f")], card = pg.querySelector(".c13-card");
    const sub = pg.querySelector(".c13-sub"), st = pg.querySelector(".c13-step"), tm = pg.querySelector(".c13-tm"), tb = tm.querySelector("b");
    const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    bar.forEach((b) => b.classList.remove("on"));
    fs.forEach((f) => f.classList.remove("on", "ok"));
    card.classList.remove("done");
    for (let i = 0; i < STEPS.length; i++) {
      if (!alive()) return;
      const S = STEPS[i];
      sub.textContent = S.sub || "";
      st.textContent = S.t;
      bar[i].classList.add("on");
      card.classList.toggle("done", !!S.done);
      go(card, [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], "snap");
      if (S.f >= 0) {
        fs[S.f].classList.add("on");
        go(fs[S.f], [{ transform: "scale(.85)" }, { transform: "none" }], "wobbly");
      }
      if (S.done) {
        fs.forEach((f) => {
          f.classList.remove("on");
          f.classList.add("ok");
        });
        pg.querySelectorAll(".c13-tups img").forEach((im, k) => go(im, [{ transform: "scale(0)" }, { transform: "none" }], "bouncy", { delay: 200 + k * 90 }));
      }
      tm.hidden = !S.tm;
      if (S.tm) {
        const t0 = performance.now(), from = S.tm * 60;
        const f = (t) => {
          const e = (t - t0) / 1e3 * 9;
          tb.textContent = mmss(Math.max(0, from - e));
          if (e < 9 && alive()) requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      }
      await wait(S.done ? 1500 : 1150);
    }
  };
  const playList = async (pg, alive) => {
    const ps = [...pg.querySelectorAll(".l13 p:not(.l13-more)")], tot = pg.querySelector(".l13-tot b");
    ps.forEach((p) => p.classList.remove("in", "ok"));
    tot.textContent = eur(0);
    for (const p of ps) {
      if (!alive()) return;
      p.classList.add("in");
      await wait(110);
    }
    R2.count(tot, L.total, 900);
    await wait(700);
    for (const p of ps.slice(0, 2)) {
      if (!alive()) return;
      p.classList.add("ok");
      await wait(380);
    }
  };
  R.phone = (root, mode = "pages") => {
    root.classList.add("p13", "p13-" + mode);
    if (mode === "pages") {
      root.innerHTML = device(`<div class="trk">${week()}${cook()}${list()}</div><nav class="tb13">${TABS.map(([n, p], i) => `<span data-i="${i}"><svg viewBox="0 0 24 24">${p}</svg>${n}</span>`).join("")}</nav>`);
      const trk = root.querySelector(".trk"), tabs = [...root.querySelectorAll(".tb13 span")], pgs = [...root.querySelectorAll(".pg")];
      const to = (i, snap) => {
        tabs.forEach((t, j) => t.classList.toggle("on", j === i));
        if (snap) trk.style.transform = `translateX(${-i * 100}%)`;
        else go(trk, [{ transform: getComputedStyle(trk).transform }, { transform: `translateX(${-i * 100}%)` }], "soft");
      };
      to(0, true);
      R7.loop(root, async (alive, still) => {
        if (still) return;
        to(0);
        await wait(2600);
        if (!alive()) return;
        to(1);
        await wait(450);
        await playCook(pgs[1], alive);
        await wait(1300);
        if (!alive()) return;
        to(2);
        await wait(450);
        await playList(pgs[2], alive);
        await wait(1800);
      }, 200);
    } else {
      root.innerHTML = `<div class="f13">${device(week())}<div class="f13-c f13-l">${cook()}</div><div class="f13-c f13-r">${list(3)}</div></div>`;
      const [l, r] = root.querySelectorAll(".f13-c");
      R7.loop(root, async (alive, still) => {
        if (still) {
          root.classList.add("l", "r");
          return;
        }
        root.classList.remove("l", "r");
        await wait(1600);
        if (!alive()) return;
        root.classList.add("l");
        go(l, [{ transform: "translate(70px,30px) scale(.6) rotate(0)", opacity: 0 }, { transform: "rotate(-5deg)", opacity: 1 }], "bouncy");
        await wait(350);
        await playCook(l, alive);
        await wait(500);
        if (!alive()) return;
        root.classList.add("r");
        go(r, [{ transform: "translate(-70px,30px) scale(.6) rotate(0)", opacity: 0 }, { transform: "rotate(4deg)", opacity: 1 }], "bouncy");
        await wait(350);
        await playList(r, alive);
        await wait(2600);
      }, 300);
    }
  };
})();
