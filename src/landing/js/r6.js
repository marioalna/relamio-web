(function() {
  const D = window.RDATA, { byId, eur, wait, go } = R2;
  const R = window.R6 = {};
  const COVER = [3, 3, 2];
  R.CHAINS = [["mercadona", "Mercadona"], ["carrefour", "Carrefour"], ["dia", "Dia"], ["eroski", "Eroski"], ["alcampo", "Alcampo"]];
  R.list = (picks, chain) => {
    const need = {};
    picks.forEach((id, i) => {
      for (const [ing, g] of Object.entries(byId[id].g)) need[ing] = (need[ing] || 0) + g * COVER[i] * 2;
    });
    const items = Object.entries(need).map(([id, g]) => {
      const x = D.ings[id], [pack, price] = x.by && x.by[chain] || [x.pack, x.price];
      if (!price) return { id, n: x.n, cost: 0 };
      if (x.loose && pack === 1e3) return { id, n: x.n, cost: g / 1e3 * price };
      return { id, n: x.n, cost: Math.ceil(g / pack) * price };
    });
    return { items, total: items.reduce((s, i) => s + i.cost, 0) };
  };
  R.shop = (root, picks, o = {}) => {
    const N = o.n || 4, base = R.list(picks, "mercadona").items.sort((a, b) => b.cost - a.cost), top = base.slice(0, N).map((i) => i.id);
    root.classList.add("sh");
    if (o.logos) root.classList.add("sh-logos");
    root.innerHTML = `<div class="sh-chips" role="radiogroup" aria-label="Tu supermercado"><i class="sh-pill" aria-hidden="true"></i>
        ${R.CHAINS.map(([k, n]) => `<button type="button" role="radio" data-c="${k}" aria-label="${n}">${o.logos ? `<img src="/img/super/${k}.svg" alt="">` : `<span>${n}</span>`}</button>`).join("")}</div>
      <div class="sh-tk"><p class="t2-h"><b>Tu compra</b><span>para 2 · 4 días</span></p>
        ${top.map((id) => `<p class="t2-i" data-i="${id}"><span>${D.ings[id].n}</span><span class="sh-v">0</span></p>`).join("")}
        <p class="t2-more">y ${base.length - N} productos más</p>
        <p class="t2-t"><span>Precios de <em class="sh-where">Mercadona</em></span><b class="sh-tot">0</b></p></div>`;
    const chips = [...root.querySelectorAll("[data-c]")], pill = root.querySelector(".sh-pill"), where = root.querySelector(".sh-where");
    const vals = /* @__PURE__ */ new Map();
    let cur = -1, auto = true, timer = 0, totV = 0;
    const place = (snap) => {
      const c = chips[Math.max(cur, 0)];
      if (snap) pill.style.transition = "none";
      pill.style.transform = `translate(${c.offsetLeft}px,${c.offsetTop}px)`;
      pill.style.width = c.offsetWidth + "px";
      if (snap) {
        void pill.offsetWidth;
        pill.style.transition = "";
      }
    };
    if (window.ResizeObserver) new ResizeObserver(() => place(true)).observe(root.querySelector(".sh-chips"));
    root.querySelectorAll(".sh-chips img").forEach((im) => im.complete || im.addEventListener("load", () => place(true)));
    function show(i, first) {
      if (i === cur) return;
      cur = i;
      const [k, n] = R.CHAINS[i], L = R.list(picks, k), by = Object.fromEntries(L.items.map((x) => [x.id, x.cost]));
      chips.forEach((c2, j) => c2.setAttribute("aria-checked", j === i));
      const c = chips[i];
      place(first);
      where.textContent = n;
      if (!first) go(where, [{ opacity: 0, transform: "translateY(60%)" }, { opacity: 1, transform: "none" }], "snap");
      root.querySelectorAll("[data-i]").forEach((p, j) => {
        const v = p.querySelector(".sh-v"), to = by[p.dataset.i], from = vals.get(p.dataset.i) ?? 0;
        vals.set(p.dataset.i, to);
        if (first || R2.reduce()) {
          v.textContent = eur(to);
          return;
        }
        setTimeout(() => {
          tween(v, from, to, 520);
          if (Math.abs(to - from) > 5e-3) go(v, [{ color: to < from ? "#2E9E5B" : "var(--acc)" }, { color: "inherit" }], "soft");
        }, j * 55);
      });
      const tot = root.querySelector(".sh-tot"), f0 = totV;
      totV = L.total;
      if (first || R2.reduce()) tot.textContent = eur(L.total);
      else {
        tween(tot, f0, L.total, 800);
        setTimeout(() => go(tot, [{ transform: "scale(1.18)" }, { transform: "none" }], "wobbly"), 760);
      }
    }
    function tween(el, from, to, ms) {
      const t0 = performance.now();
      const f = (now) => {
        const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
        el.textContent = eur(from + (to - from) * e);
        if (p < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }
    chips.forEach((c, i) => c.onclick = () => {
      auto = false;
      clearTimeout(timer);
      show(i);
    });
    const tick = () => {
      if (!auto) return;
      show((cur + 1) % chips.length);
      timer = setTimeout(tick, 2300);
    };
    show(0, true);
    requestAnimationFrame(() => place(true));
    R2.visible(root, (v) => {
      clearTimeout(timer);
      if (v && auto && !R2.reduce()) timer = setTimeout(tick, 1400);
    }, 0.5);
    return { show };
  };
  const DAYS = ["D", "L", "M", "X", "J", "V", "S"], NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  R.cookDays = (root, picks, mode = "pick") => {
    const c = R2.cook(root), head = root.querySelector(".c2-day");
    root.classList.add("cd", "cd-" + mode);
    head.outerHTML = `<span class="cd-wk" aria-hidden="true"><b class="cd-dot"></b>${DAYS.map((d, i) => `<i data-d="${i}">${d}</i>`).join("")}</span><span class="cd-name"></span>`;
    const dot = root.querySelector(".cd-dot"), name = root.querySelector(".cd-name"), cells = [...root.querySelectorAll(".cd-wk i")];
    const at = (i, first) => {
      dot.style.transform = `translateX(${cells[i].offsetLeft}px)`;
      cells.forEach((x, j) => x.classList.toggle("on", j === i));
      name.textContent = NAMES[i];
      if (!first) go(name, [{ opacity: 0, transform: "translateY(50%)" }, { opacity: 1, transform: "none" }], "snap");
    };
    const rounds = mode === "split" ? [[0, picks.slice(0, 2)], [3, picks.slice(2)]] : [[0, picks], [6, picks], [3, picks]];
    if (mode === "split") [0, 3].forEach((i) => cells[i].classList.add("set"));
    requestAnimationFrame(() => at(rounds[0][0], true));
    if (R2.reduce()) {
      requestAnimationFrame(() => c.fill(picks));
      return c;
    }
    let on = false, busy = false, k = 0;
    const play = async () => {
      if (busy) return;
      busy = true;
      while (on) {
        const [d, p] = rounds[k % rounds.length];
        at(d, k === 0);
        await wait(k === 0 ? 0 : 650);
        await c.play(p, 0.9);
        await wait(1900);
        k++;
      }
      busy = false;
    };
    R2.visible(root, (v) => {
      on = v;
      if (v) play();
    }, 0.45);
    return c;
  };
})();
(function() {
  const { wait, go } = R2, R = window.R6;
  const DAYS = ["D", "L", "M", "X", "J", "V", "S"], NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  R.cookWeek = (root, picks) => {
    const [p, l, z] = picks;
    const PLANS = [[[0, [p, l]], [3, [z]]], [[6, [p, l, z]]], [[0, [l]], [2, [p, z]]]];
    root.classList.add("cw");
    root.innerHTML = `<div class="cw-wk" aria-hidden="true">${DAYS.map((d, i) => `<div class="cw-d"><i>${d}</i><span class="cw-ph"></span></div>`).join("")}</div><div class="cw-card"></div>`;
    const c = R2.cook(root.querySelector(".cw-card")), head = root.querySelector(".c2-day"), ds = [...root.querySelectorAll(".cw-d")];
    const clear = () => ds.forEach((d) => {
      d.className = "cw-d";
      d.querySelector(".cw-ph").innerHTML = "";
    });
    const mark = async (plan, still) => {
      clear();
      for (const [i, dish] of plan) {
        const d = ds[i];
        d.classList.add("set");
        d.querySelector(".cw-ph").innerHTML = dish.map((id) => `<img src="${R2.img(id)}" alt="">`).join("");
        if (still) continue;
        go(d.querySelector("i"), [{ transform: "scale(.4)" }, { transform: "none" }], "wobbly");
        d.querySelectorAll("img").forEach((im, j) => go(im, [{ opacity: 0, transform: "translateY(-12px) scale(.5)" }, { opacity: 1, transform: "none" }], "bouncy", { delay: 140 + j * 90 }));
        await wait(520);
      }
    };
    const active = (i, still) => {
      ds.forEach((d, j) => d.classList.toggle("on", j === i));
      head.textContent = NAMES[i];
      if (!still) go(head, [{ opacity: 0, transform: "translateY(50%)" }, { opacity: 1, transform: "none" }], "snap");
    };
    if (R2.reduce()) {
      mark(PLANS[0], true);
      active(0, true);
      requestAnimationFrame(() => c.fill(PLANS[0][0][1]));
      return c;
    }
    mark(PLANS[0], true);
    active(0, true);
    let on = false, busy = false, k = 0;
    const play = async () => {
      if (busy) return;
      busy = true;
      while (on) {
        const plan = PLANS[k % PLANS.length];
        c.reset();
        ds.forEach((d) => d.classList.remove("on"));
        await mark(plan);
        await wait(350);
        for (const [i, dish] of plan) {
          if (!on) break;
          active(i);
          await c.play(dish, 0.8);
          await wait(1300);
        }
        k++;
        await wait(400);
      }
      busy = false;
    };
    R2.visible(root, (v) => {
      on = v;
      if (v) play();
    }, 0.45);
    return c;
  };
})();
