(function() {
  const { byId, img, wait, go } = R2, R = window.R10 = {};
  const FAV = "pollo-salsa-almendras-arroz", OVEN = "lasana-verduras", ALT = "albondigas-tomate", T = 3;
  const short = (id) => (R2.STEPS[id] || [, byId[id].n])[1];
  const DAYS = ["Lun", "Mar", "Mié", "Jue"];
  const M = [
    { ev: "El martes ceno fuera.", res: "Esa ración, al congelador. El resto de tu semana, ajustado." },
    { ev: "No tengo horno.", res: "Fuera los platos con horno. Entran otros." },
    { ev: "No como cebolla.", res: "Adaptado: sin cebolla, en cada receta." },
    { ev: "Me encanta este pollo.", res: "Te saldrá más, y antes, en tu mazo." }
  ];
  R.grid = (root) => {
    const g0 = R2.slots(R5.WEEK);
    let g = g0.slice();
    root.classList.add("gw");
    root.innerHTML = `<div class="gw-h">${DAYS.map((d) => `<b>${d}</b>`).join("")}</div>
      <div class="gw-g">${[0, 1].map((m) => DAYS.map((_, i) => {
      const k = i * 2 + m;
      return `<div class="gw-c" data-k="${k}"><div class="gw-in"><div class="gw-f"><img alt=""><i>${m ? R2.MOON : R2.SUN}</i><span class="gw-n"></span><em class="gw-tag">sin cebolla</em></div><div class="gw-b"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8m-2.5-8v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 3c-2 0-3 2.5-3 6s1 4 3 4m0-10v18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><b>Fuera</b><small class="gw-ice">❄︎ al congelador</small></div></div></div>`;
    }).join("")).join("")}</div>`;
    const cs = [...root.querySelectorAll(".gw-c")].sort((a, b) => a.dataset.k - b.dataset.k);
    const paint = (c, id) => {
      c.dataset.id = id;
      c.querySelector("img").src = img(id);
      c.querySelector(".gw-n").textContent = short(id);
    };
    const api = {
      cards: cs,
      reset() {
        g = g0.slice();
        root.className = "gw";
        cs.forEach((c, k) => {
          c.className = "gw-c";
          paint(c, g[k]);
        });
      },
      async out(still) {
        const c = cs[T];
        c.classList.add("out");
        if (!still) {
          go(c, [{ transform: "scale(1.12)" }, { transform: "none" }], "wobbly");
          await wait(500);
        }
        root.classList.add("ice");
      },
      async noOven(still) {
        const hit = cs.filter((c) => c.dataset.id === OVEN && !c.classList.contains("out"));
        for (const c of hit) {
          if (still) {
            paint(c, ALT);
            continue;
          }
          c.classList.add("flip");
          await wait(330);
          paint(c, ALT);
          c.classList.remove("flip");
          c.classList.add("new");
          go(c, [{ transform: "scale(1.12)" }, { transform: "none" }], "wobbly");
          await wait(160);
        }
      },
      async tag(still) {
        root.classList.add("scan");
        for (const c of cs) {
          if (c.classList.contains("out")) continue;
          c.classList.add("tag");
          if (!still) await wait(70);
        }
      },
      async fav(still) {
        cs.filter((c) => c.dataset.id === FAV && !c.classList.contains("out")).forEach((c) => {
          c.classList.add("fav");
          if (!still) go(c, [{ transform: "translateY(0)" }, { transform: "translateY(-8px) scale(1.06)" }, { transform: "none" }], "wobbly");
        });
      }
    };
    api.reset();
    return api;
  };
  const DO = (G, i, still) => [G.out, G.noOven, G.tag, G.fav][i].call(G, still);
  R.cause = (root) => {
    root.classList.add("ca");
    root.innerHTML = `<h3 class="ca-ev"><span class="ca-q">«</span><span class="ca-t"></span><i class="ca-caret"></i><span class="ca-q">»</span></h3>
      <div class="ca-arrow" aria-hidden="true"><svg viewBox="0 0 24 40"><path d="M12 2v32m-8-8 8 9 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="ca-wk"></div>
      <p class="ca-res"><span></span></p>
      <div class="ca-dots">${M.map((m, i) => `<button type="button" data-i="${i}" aria-label="${m.ev}"><i></i></button>`).join("")}</div>`;
    const G = R.grid(root.querySelector(".ca-wk")), ev = root.querySelector(".ca-t"), res = root.querySelector(".ca-res span"), dots = [...root.querySelectorAll(".ca-dots button")], arrow = root.querySelector(".ca-arrow");
    let jump = null;
    dots.forEach((d, i) => d.onclick = () => {
      jump = i;
    });
    async function eatOut() {
      const src = G.cards[T], cs = G.cards;
      const order = cs.map((c, k) => [c, Math.abs((k >> 1) - (T >> 1)) + (k % 2 ? 0 : 0.5)]).sort((a, b) => a[1] - b[1]);
      order.forEach(([c, d]) => go(c, [{ transform: "none" }, { transform: "translateY(-7px) scale(1.04)" }, { transform: "none" }], "soft", { delay: d * 110 }));
      src.classList.add("ring");
      await wait(260);
      await G.out(true);
      go(src, [{ transform: "scale(1.15)" }, { transform: "none" }], "wobbly");
      await wait(650);
      src.classList.add("frozen");
      src.classList.remove("ring");
      go(src.querySelector(".gw-ice"), [{ transform: "scale(0) rotate(-90deg)", opacity: 0 }, { transform: "none", opacity: 1 }], "wobbly");
      await wait(500);
    }
    async function step(i, still, alive = () => true) {
      const dur = M[i].ev.length * 42 + 1e3 + 300 + 3200;
      dots.forEach((d, j) => {
        const f = d.firstElementChild;
        f.style.transition = "none";
        f.style.width = j < i || still && j === i ? "100%" : "0";
        d.classList.toggle("on", j === i);
      });
      if (!still) {
        void dots[i].offsetWidth;
        const f = dots[i].firstElementChild;
        f.style.transition = `width ${dur}ms linear`;
        f.style.width = "100%";
      }
      res.textContent = "";
      root.classList.remove("done", "fx", "fx-ok");
      G.reset();
      root.classList.toggle("m0", i === 0);
      if (still) {
        ev.textContent = M[i].ev;
        await DO(G, i, true);
        if (i === 0) G.cards[T].classList.add("frozen");
        res.textContent = M[i].res;
        root.classList.add("done");
        return;
      }
      ev.textContent = "";
      for (const ch of M[i].ev) {
        if (!alive() || jump !== null) return;
        ev.textContent += ch;
        await wait(42);
      }
      await wait(350);
      go(arrow, [{ transform: "translateY(-10px)", opacity: 0 }, { transform: "none", opacity: 1 }], "bouncy");
      await wait(350);
      if (i === 0) await eatOut();
      else await DO(G, i);
      await wait(300);
      res.textContent = M[i].res;
      root.classList.add("done");
      go(res, [{ transform: "translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }], "snap");
    }
    R7.loop(root, async (alive, still) => {
      if (still) {
        await step(0, true);
        return;
      }
      for (let i = 0; i < M.length; i++) {
        if (!alive()) return;
        if (jump !== null) {
          i = jump;
          jump = null;
        }
        await step(i, false, alive);
        for (let t = 0; t < 32; t++) {
          if (!alive() || jump !== null) break;
          await wait(100);
        }
        if (jump !== null) i = jump - 1;
      }
    }, 100);
  };
  R.finger = (root) => {
    root.classList.add("fi");
    root.innerHTML = `<h3 class="fi-ev"></h3>
      <div class="fi-ph"><div class="fi-top"><b>Tu semana</b><button type="button" class="fi-tu">Tú</button></div><div class="fi-wk"></div>
        <div class="fi-sheet"><i class="fi-grab"></i><div class="fi-body"></div></div>
        <span class="fi-dot" aria-hidden="true"></span><p class="fi-toast"></p></div>
      <p class="fi-res"></p>`;
    const G = R.grid(root.querySelector(".fi-wk")), evEl = root.querySelector(".fi-ev"), resEl = root.querySelector(".fi-res");
    const ph = root.querySelector(".fi-ph"), sheet = root.querySelector(".fi-sheet"), body = root.querySelector(".fi-body"), dot = root.querySelector(".fi-dot"), toast = root.querySelector(".fi-toast");
    const at = (el) => {
      const a = ph.getBoundingClientRect(), b = el.getBoundingClientRect();
      return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2];
    };
    const point = async (el, alive) => {
      const [x, y] = at(el);
      dot.style.transform = `translate(${x - 22}px,${y - 22}px)`;
      dot.classList.add("on");
      await wait(650);
      if (!alive()) return;
      dot.classList.add("press");
      el.classList.add("pressed");
      await wait(220);
      dot.classList.remove("press");
      el.classList.remove("pressed");
      await wait(200);
    };
    const open = async (html) => {
      body.innerHTML = html;
      sheet.classList.add("on");
      await wait(520);
    };
    const close = async () => {
      sheet.classList.remove("on");
      await wait(380);
    };
    const say = async (t) => {
      toast.textContent = t;
      toast.classList.add("on");
      await wait(1300);
      toast.classList.remove("on");
    };
    const pollo = byId[FAV];
    const SHEETS = [
      { target: () => G.cards[T], sheet: `<p class="fi-st">Martes · cena</p><div class="fi-tiles"><button>Cambiar</button><button>Mover</button><button data-go>Como fuera</button><button>Quitar</button></div>`, after: async () => {
        await G.out();
        await say("¿Congelamos la ración? · Sí");
      } },
      { target: () => root.querySelector(".fi-tu"), sheet: `<p class="fi-st">Tu cocina tiene</p><div class="fi-chips"><button class="on">Fuegos</button><button class="on" data-go>Horno</button><button class="on">Microondas</button><button>Freidora de aire</button></div>`, after: () => G.noOven(), toggle: true },
      { target: () => root.querySelector(".fi-tu"), sheet: `<p class="fi-st">No como</p><div class="fi-chips"><button data-go>Cebolla</button><button>Pimiento</button><button>Champiñones</button><button>Marisco</button></div>`, after: () => G.tag(), toggle: true },
      { target: () => G.cards.find((c) => c.dataset.id === FAV), sheet: `<div class="fi-dish"><img src="${img(FAV)}" alt=""><div><b>${pollo.n}</b><span><button>📌</button><button data-go>♡</button><button>🚫</button></span></div></div>`, after: () => G.fav(), heart: true }
    ];
    R7.loop(root, async (alive, still) => {
      if (still) {
        evEl.textContent = M[0].ev;
        await G.out(true);
        resEl.textContent = M[0].res;
        root.classList.add("done");
        return;
      }
      for (let i = 0; i < M.length; i++) {
        if (!alive()) return;
        G.reset();
        root.classList.remove("done");
        resEl.textContent = "";
        evEl.innerHTML = M[i].ev.split(" ").map((w, j) => `<i style="--d:${j * 80}ms">${w}</i>`).join(" ");
        evEl.classList.remove("in");
        void evEl.offsetWidth;
        evEl.classList.add("in");
        await wait(1100);
        const S = SHEETS[i];
        await point(S.target(), alive);
        if (!alive()) return;
        await open(S.sheet);
        const b = body.querySelector("[data-go]");
        await point(b, alive);
        if (!alive()) return;
        if (S.toggle) b.classList.toggle("on");
        if (S.heart) {
          b.textContent = "♥";
          b.classList.add("on");
        }
        await wait(450);
        await close();
        dot.classList.remove("on");
        await S.after();
        await wait(250);
        resEl.textContent = M[i].res;
        root.classList.add("done");
        go(resEl, [{ transform: "translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }], "snap");
        await wait(2600);
      }
    }, 300);
  };
})();
