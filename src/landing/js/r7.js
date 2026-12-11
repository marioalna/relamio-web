(function() {
  const D = window.RDATA, { byId, img, eur, wait, go } = R2;
  const R = window.R7 = {};
  const W = () => R5.WEEK;
  R.loop = (root, step, gap = 1500) => {
    if (R2.reduce()) {
      step(() => false, true);
      return;
    }
    let on = false, busy = false;
    const run = async () => {
      if (busy) return;
      busy = true;
      while (on) {
        await step(() => on, false);
        if (on) await wait(gap);
      }
      busy = false;
    };
    R2.visible(root, (v) => {
      on = v;
      if (v) run();
    }, 0.45);
  };
  const tap = async (el) => {
    if (!el) return;
    el.classList.add("tapped");
    await go(el, [{ transform: "scale(1)" }, { transform: "scale(.86)" }, { transform: "scale(1)" }], "snap");
    el.classList.remove("tapped");
  };
  R.pantry = (root, o = {}) => {
    const L = R6.list(W(), "mercadona"), all = L.items.filter((i) => i.cost > 0);
    const home = ["arroz", "leche", "tomate-triturado"].filter((id) => all.some((i) => i.id === id)).slice(0, 2);
    const shown = [...home, ...all.filter((i) => !home.includes(i.id)).sort((a, b) => b.cost - a.cost).map((i) => i.id)].slice(0, o.n || 5);
    const by = Object.fromEntries(all.map((i) => [i.id, i]));
    root.classList.add("pn");
    root.innerHTML = `<p class="pn-h"><b>Por comprar</b><span><em class="pn-n">${all.length}</em> productos · <em class="pn-t">${eur(L.total)}</em></span></p>
      <div class="pn-l">${shown.map((id) => `<p class="pn-i" data-i="${id}"><i></i><span>${by[id].n}</span><b>${eur(by[id].cost)}</b></p>`).join("")}</div>
      <p class="pn-g" hidden>Ya lo tienes</p><div class="pn-y"></div>`;
    const n = root.querySelector(".pn-n"), t = root.querySelector(".pn-t"), list = root.querySelector(".pn-l"), yes = root.querySelector(".pn-y"), g = root.querySelector(".pn-g");
    const reset = () => {
      home.forEach((id) => list.prepend(root.querySelector(`[data-i="${id}"]`)));
      root.querySelectorAll(".pn-i").forEach((p) => p.classList.remove("ok"));
      g.hidden = true;
      n.textContent = all.length;
      t.textContent = eur(L.total);
    };
    R.loop(root, async (alive, still) => {
      reset();
      let left = all.length, tot = L.total;
      if (!still) await wait(900);
      for (const id of home) {
        if (!alive() && !still) return;
        const p = root.querySelector(`[data-i="${id}"]`), first = p.getBoundingClientRect();
        if (!still) {
          await tap(p.querySelector("i"));
        }
        p.classList.add("ok");
        g.hidden = false;
        yes.append(p);
        left--;
        tot -= by[id].cost;
        n.textContent = left;
        if (still) {
          t.textContent = eur(tot);
          continue;
        }
        const last = p.getBoundingClientRect();
        go(p, [{ transform: `translateY(${first.top - last.top}px)` }, { transform: "none" }], "soft");
        R2.count(t, tot, 600);
        go(n, [{ transform: "scale(1.4)" }, { transform: "none" }], "wobbly");
        await wait(900);
      }
      if (!still) await wait(1800);
    });
  };
  R.adapt = (root, id = "lentejas-estofadas-verduras", what = "cebolla") => {
    root.classList.add("ad");
    root.innerHTML = `<div class="ad-c"><img src="${img(id)}" alt=""><b>${byId[id].n}</b><span class="ad-tape">Adaptado: sin ${what}</span></div>
      <p class="ad-no"><span>No como</span><button type="button" class="ad-chip">${what[0].toUpperCase() + what.slice(1)}</button></p>`;
    const chip = root.querySelector(".ad-chip"), tape = root.querySelector(".ad-tape");
    R.loop(root, async (alive, still) => {
      root.classList.remove("on");
      if (still) {
        root.classList.add("on");
        return;
      }
      await wait(900);
      if (!alive()) return;
      await tap(chip);
      root.classList.add("on");
      go(tape, [{ transform: "translateX(-30%) rotate(-12deg) scale(1.3)", opacity: 0 }, { transform: "rotate(-4deg)", opacity: 1 }], "bouncy");
      await wait(2600);
    });
  };
  R.freezer = (root, o = {}) => {
    const g = R2.slots(W());
    root.classList.add("fz");
    root.innerHTML = `${o.note !== false ? `<p class="fz-note" hidden><img src="/img/icon.png" alt=""><span><b>Relamio</b>Esta noche, saca del congelador: ${byId[g[7]].n}</span></p>` : ""}
      <div class="fz-box" data-b="n"><p><b>Nevera</b><em>0</em></p><div></div></div>
      <div class="fz-box" data-b="c"><p><b>Congelador</b><em>0</em></p><div></div></div>
      <p class="fz-ev" hidden>Jueves, cena · <b>Como fuera</b></p>`;
    const box = (k) => root.querySelector(`[data-b="${k}"] div`), cnt = (k) => root.querySelector(`[data-b="${k}"] em`);
    const note = root.querySelector(".fz-note"), ev = root.querySelector(".fz-ev");
    const put = (k, id) => {
      const s = document.createElement("img");
      s.src = img(id);
      s.alt = "";
      box(k).append(s);
      cnt(k).textContent = box(k).children.length;
      return s;
    };
    R.loop(root, async (alive, still) => {
      box("n").innerHTML = box("c").innerHTML = "";
      cnt("n").textContent = cnt("c").textContent = 0;
      ev.hidden = true;
      if (note) note.hidden = true;
      for (let i = 0; i < 8; i++) {
        const s = put(i < 6 ? "n" : "c", g[i]);
        if (!still) {
          go(s, [{ transform: "translateY(-26px) scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], "bouncy");
          await wait(110);
        }
      }
      if (still) return;
      await wait(1100);
      if (!alive()) return;
      ev.hidden = false;
      go(ev, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], "wobbly");
      await wait(1e3);
      if (!alive()) return;
      const from = box("n").lastElementChild, a = from.getBoundingClientRect();
      from.style.visibility = "hidden";
      const ph = document.createElement("img");
      ph.style.visibility = "hidden";
      ph.src = from.src;
      box("c").append(ph);
      await R2.fly(a, ph.getBoundingClientRect(), { img: g[5], cls: "round", dur: 620, arc: -40 });
      from.remove();
      ph.style.visibility = "";
      cnt("n").textContent = box("n").children.length;
      cnt("c").textContent = box("c").children.length;
      go(ph, [{ transform: "scale(1.3)" }, { transform: "none" }], "wobbly");
      if (note) {
        await wait(1200);
        note.hidden = false;
        go(note, [{ transform: "translateY(-120%)", opacity: 0 }, { transform: "none", opacity: 1 }], "snap");
      }
      await wait(3e3);
    }, 600);
  };
  R.marks = (root, id = "albondigas-tomate") => {
    root.classList.add("mk");
    const M = [["📌", "Fijo: entra solo en tu mazo cada semana"], ["❤️", "Favorito: te sale más en el mazo y primero al añadir"]];
    root.innerHTML = `<div class="mk-c"><img src="${img(id)}" alt=""><div class="mk-b">${M.map(([e], i) => `<button type="button" data-m="${i}">${e}</button>`).join("")}</div><b>${byId[id].n}</b></div><p class="mk-t"></p>`;
    const t = root.querySelector(".mk-t"), bs = [...root.querySelectorAll("[data-m]")];
    R.loop(root, async (alive, still) => {
      for (let i = 0; i < M.length; i++) {
        bs.forEach((b, j) => b.classList.toggle("on", j === i));
        t.textContent = M[i][1];
        if (still) return;
        bs.forEach((b) => b.classList.remove("on"));
        await wait(500);
        if (!alive()) return;
        await tap(bs[i]);
        bs[i].classList.add("on");
        go(t, [{ transform: "translateY(40%)", opacity: 0 }, { transform: "none", opacity: 1 }], "snap");
        await wait(2400);
        if (!alive()) return;
      }
    }, 300);
  };
  R.live = (root) => {
    const id = "lentejas-estofadas-verduras";
    root.classList.add("lv");
    root.innerHTML = `<p class="lv-d">domingo, 13 de diciembre</p><p class="lv-h">18:42</p>
      <div class="lv-a"><img src="${img(id)}" alt=""><span><small>Relamio · Fuego 2</small><b>Lentejas, al fuego</b></span><em class="lv-t">25:00</em><i class="lv-bar"><i></i></i></div>`;
    const t = root.querySelector(".lv-t"), bar = root.querySelector(".lv-bar i"), a = root.querySelector(".lv-a");
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    R.loop(root, async (alive, still) => {
      if (still) {
        t.textContent = "12:40";
        bar.style.width = "49%";
        return;
      }
      go(a, [{ transform: "translateY(30px) scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], "bouncy");
      const t0 = performance.now(), from = 25 * 60, ms = 6e3;
      while (alive() && performance.now() - t0 < ms) {
        const p = (performance.now() - t0) / ms, s = from - p * 12.4 * 60;
        t.textContent = fmt(s);
        bar.style.width = (1 - s / from) * 100 + "%";
        await wait(50);
      }
      await wait(800);
    }, 400);
  };
  R.saved = (root) => {
    const g = R2.slots(W());
    root.classList.add("sv");
    root.innerHTML = `<div class="sv-st"><div class="sv-w b"></div><div class="sv-w a"></div><div class="sv-w main"><div class="sv-g">${g.map((id) => `<img src="${img(id)}" alt="">`).join("")}</div>
      <button type="button" class="sv-btn"><span>☆</span> Guardar esta semana</button></div></div>
      <p class="sv-use" hidden><b>Usar una semana guardada</b> · ${["Semana de cuchara", "La de diciembre"].map((n) => `<span>${n}</span>`).join(" · ")}</p>`;
    const btn = root.querySelector(".sv-btn"), st = root.querySelector(".sv-st"), use = root.querySelector(".sv-use");
    R.loop(root, async (alive, still) => {
      root.classList.remove("on");
      btn.firstElementChild.textContent = "☆";
      use.hidden = true;
      if (!still) {
        await wait(900);
        if (!alive()) return;
        await tap(btn);
      }
      btn.firstElementChild.textContent = "★";
      root.classList.add("on");
      if (still) {
        use.hidden = false;
        return;
      }
      R2.burst(btn.getBoundingClientRect().left + 24, btn.getBoundingClientRect().top, 18);
      await wait(700);
      go(st, [{ transform: "none" }, { transform: "scale(.92) translateY(6px)" }, { transform: "none" }], "soft");
      use.hidden = false;
      go(use, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], "snap");
      await wait(2800);
    }, 500);
  };
  const STYLE = {
    // what a week of that style could look like with the dishes in this demo
    Casero: ["pollo-salsa-almendras-arroz", "albondigas-tomate", "pisto-huevo"],
    Cuchara: ["lentejas-estofadas-verduras", "albondigas-tomate", "pollo-salsa-almendras-arroz"],
    "Más verde": ["lentejas-estofadas-verduras", "curry-garbanzos-coco", "lasana-verduras"],
    Internacional: ["curry-garbanzos-coco", "lasana-verduras", "pollo-salsa-almendras-arroz"]
  };
  R.mixer = (root) => {
    let people = 2, style = "Casero", no = false, auto = true;
    root.classList.add("mx");
    root.innerHTML = `<div class="mx-row"><span>Para</span><div class="mx-pp"><button type="button" data-p="-1" aria-label="Menos">−</button><b class="mx-n">2</b><button type="button" data-p="1" aria-label="Más">+</button></div></div>
      <div class="mx-row mx-st">${Object.keys(STYLE).map((s) => `<button type="button" class="mx-chip" data-s="${s}">${s}</button>`).join("")}</div>
      <div class="mx-row"><span>No como</span><button type="button" class="mx-chip mx-no">Cebolla</button></div>
      <div class="mx-fan">${[0, 1, 2].map((i) => `<div class="mx-c" style="--a:${(i - 1) * 7}deg"><img alt=""><b></b><span class="ad-tape">Adaptado: sin cebolla</span></div>`).join("")}</div>
      <p class="mx-sum"><b class="mx-tot"></b><span class="mx-what"></span></p>`;
    const cards = [...root.querySelectorAll(".mx-c")], tot = root.querySelector(".mx-tot"), what = root.querySelector(".mx-what");
    let shownTot = 0, lastIds = [];
    const total = () => {
      const L = R6.list(STYLE[style], "mercadona");
      return L.total * people / 2;
    };
    function render(first) {
      root.querySelector(".mx-n").textContent = people;
      root.querySelectorAll("[data-s]").forEach((b) => b.classList.toggle("on", b.dataset.s === style));
      root.querySelector(".mx-no").classList.toggle("on", no);
      root.classList.toggle("is-no", no);
      const ids = STYLE[style];
      cards.forEach((c, i) => {
        if (lastIds[i] === ids[i]) return;
        c.querySelector("img").src = img(ids[i]);
        c.querySelector("b").textContent = byId[ids[i]].n;
        if (!first) go(c, [{ transform: "rotate(var(--a)) translateY(40px) scale(.8)", opacity: 0 }, { transform: "rotate(var(--a))", opacity: 1 }], "bouncy", { delay: i * 80 });
      });
      lastIds = ids.slice();
      if (no && !first) cards.forEach((c, i) => go(c.querySelector(".ad-tape"), [{ transform: "rotate(-12deg) scale(1.4)", opacity: 0 }, { transform: "rotate(-4deg)", opacity: 1 }], "bouncy", { delay: i * 90 }));
      what.textContent = `${people * 4} comidas · para ${people}`;
      const to = total();
      if (first) tot.textContent = eur(to);
      else R2.count(tot, to, 600);
      shownTot = to;
    }
    root.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => {
      auto = false;
      people = Math.max(1, Math.min(6, people + +b.dataset.p));
      render();
    });
    root.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => {
      auto = false;
      style = b.dataset.s;
      render();
    });
    root.querySelector(".mx-no").onclick = () => {
      auto = false;
      no = !no;
      render();
    };
    render(true);
    const SCRIPT = [() => {
      style = "Cuchara";
    }, () => {
      people = 3;
    }, () => {
      no = true;
    }, () => {
      style = "Más verde";
    }, () => {
      people = 2;
      no = false;
      style = "Casero";
    }];
    let k = 0;
    R.loop(root, async (alive) => {
      await wait(1700);
      if (!alive() || !auto) return;
      const before = { style, people, no };
      SCRIPT[k++ % SCRIPT.length]();
      const el = style !== before.style ? root.querySelector(`[data-s="${style}"]`) : people !== before.people ? root.querySelector(`[data-p="${people > before.people ? 1 : -1}"]`) : root.querySelector(".mx-no");
      await tap(el);
      render();
    }, 300);
  };
})();
