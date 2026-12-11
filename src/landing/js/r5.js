(function() {
  const D = window.RDATA, { byId, img, eur, wait, go } = R2;
  const R = window.R5 = {};
  R.WEEK = R2.week("pollo-salsa-almendras-arroz");
  const AISLE = { meat: "Carne y pescado", produce: "Fruta y verdura", pasta_rice_legumes: "Arroz, pasta y legumbres", canned: "Conservas", dairy_eggs: "Lácteos y huevos", bakery: "Panadería", frozen: "Congelados", spices: "Especias", oils: "Aceites" };
  const COVER = [3, 3, 2];
  R.reheat = (d) => {
    const m = /(\d+)(?:[–-]\d+)?\s*min/.exec(d.reheat);
    return m ? `${m[1]} min` : "Microondas";
  };
  R.on = (el, f, th = 0.4) => R2.visible(el, (v) => v && f(), th);
  R.byAisle = (picks) => {
    const need = {};
    picks.forEach((id, i) => {
      for (const [ing, g] of Object.entries(byId[id].g)) need[ing] = (need[ing] || 0) + g * COVER[i] * 2;
    });
    const groups = {};
    for (const [id, g] of Object.entries(need)) {
      const x = D.ings[id];
      if (!x.price) continue;
      const cost = x.loose ? g / 1e3 * x.price : Math.ceil(g / x.pack) * x.price;
      const q = x.loose ? `${Math.round(g / 10) * 10} g` : `${Math.ceil(g / x.pack)} ud`;
      (groups[x.aisle] = groups[x.aisle] || []).push({ n: x.n, cost, q });
    }
    return Object.entries(groups).map(([a, items]) => ({ a: AISLE[a] || a, items: items.sort((p, q) => q.cost - p.cost), sum: items.reduce((s, i) => s + i.cost, 0) })).sort((p, q) => q.sum - p.sum);
  };
  R.pick = (root) => {
    root.classList.add("pk");
    root.innerHTML = `<div class="pk-deck"></div><div class="pk-row">${[0, 1, 2].map((i) => `<div class="pk-slot"><span>${i + 1}</span></div>`).join("")}</div><p class="pk-done" hidden><span class="pk-spark">8 comidas, listas</span><button type="button" class="again">Otra vez</button></p>`;
    const slots = [...root.querySelectorAll(".pk-slot")], done = root.querySelector(".pk-done");
    let picks = [], deck;
    const order = () => R2.ids.filter((id) => !picks.includes(id));
    async function onPick(id, rect) {
      const s = slots[picks.length];
      picks.push(id);
      const to = s.getBoundingClientRect();
      await R2.fly(rect, to, { img: id, cls: "photo", dur: 560, arc: -50, rot: 8 });
      s.classList.add("is-full");
      s.innerHTML = `<img src="${img(id)}" alt=""><b>${byId[id].n}</b>`;
      go(s, [{ transform: "scale(1.12)" }, { transform: "none" }], "wobbly");
      if (picks.length < 3) {
        deck.reset(order());
        return;
      }
      root.classList.add("is-done");
      done.hidden = false;
      go(done, [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], "wobbly");
      const r = done.querySelector(".pk-spark").getBoundingClientRect();
      R2.burst(r.left + r.width / 2, r.top, 34);
    }
    deck = R2.deck(root.querySelector(".pk-deck"), { onPick });
    done.querySelector(".again").onclick = () => {
      picks = [];
      root.classList.remove("is-done");
      done.hidden = true;
      slots.forEach((s, i) => {
        s.className = "pk-slot";
        s.innerHTML = `<span>${i + 1}</span>`;
      });
      deck.reset(order());
    };
  };
  R.tuppers = (root, picks = R.WEEK, o = {}) => {
    const g = R2.slots(picks);
    root.classList.add("tp");
    if (o.row) root.classList.add("tp-row");
    root.innerHTML = R2.DAYS.map((d, i) => {
      const a = byId[g[i * 2]], b = byId[g[i * 2 + 1]];
      return `<div class="tp-d"><p class="tp-h"><b>${["Lunes", "Martes", "Miércoles", "Jueves"][i]}</b></p>
        <div class="tp-ph"><span><img src="${img(a.id)}" alt=""><i>${R2.SUN}</i></span><span><img src="${img(b.id)}" alt=""><i>${R2.MOON}</i></span></div>
        <p class="tp-t"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="6" y="8" width="9" height="8" rx="1.2" fill="currentColor" opacity=".35"/><circle cx="18" cy="10" r="1.2" fill="currentColor"/><circle cx="18" cy="14" r="1.2" fill="currentColor"/></svg>${R.reheat(a)}</p></div>`;
    }).join("");
    const ds = [...root.children];
    R.on(root, async () => {
      for (const d of ds) {
        d.classList.remove("is-hot");
      }
      for (const d of ds) {
        d.classList.add("is-hot");
        go(d, [{ transform: "translateY(14px) scale(.96)", opacity: 0.3 }, { transform: "none", opacity: 1 }], "bouncy");
        await wait(170);
      }
    });
  };
  R.aisles = (root, picks = R.WEEK) => {
    const G = R.byAisle(picks), total = G.reduce((s, x) => s + x.sum, 0), n = G.reduce((s, x) => s + x.items.length, 0);
    root.classList.add("ai");
    root.innerHTML = `<p class="ai-h"><b>Tu compra</b><span>${n} productos · para 2</span></p>
      ${G.map((x, i) => `<details class="ai-g"${i === 0 ? " open" : ""}><summary><span>${x.a}</span><em>${x.items.length}</em><b>${eur(x.sum)}</b></summary>
        <ul>${x.items.map((it) => `<li><i></i><span>${it.n}</span><small>${it.q}</small><b>${eur(it.cost)}</b></li>`).join("")}</ul></details>`).join("")}
      <p class="ai-t"><span>Precios de supermercado,<br>en paquetes de verdad</span><b>${eur(total)}</b></p>`;
    root.querySelectorAll("details").forEach((d) => d.addEventListener("toggle", () => {
      if (d.open) root.querySelectorAll("details").forEach((o) => {
        if (o !== d) o.open = false;
      });
    }));
    R.on(root, async () => {
      const li = [...root.querySelectorAll("details[open] li")];
      li.forEach((l) => l.classList.remove("ok"));
      await wait(500);
      for (const l of li) {
        l.classList.add("ok");
        await wait(260);
      }
    });
    return { total };
  };
  R.cookFull = (root, picks = R.WEEK, sp = 0.9) => {
    const c = R2.cook(root);
    let on = false, busy = false;
    const play = async () => {
      if (busy) return;
      busy = true;
      while (on) {
        await c.play(picks, sp);
        await wait(2200);
      }
      busy = false;
    };
    if (R2.reduce()) c.fill(picks);
    else R2.visible(root, (v) => {
      on = v;
      if (v) play();
    }, 0.45);
    return c;
  };
  R.faq = (root) => {
    const Q = [
      ["¿Tengo que cocinar todos los días?", "No. Eliges qué días cocinas, uno o varios, y los demás solo calientas."],
      ["¿Y si un plato no me apetece?", "Lo cambias por otro cuando quieras, también con la semana ya hecha."],
      ["¿Y si tengo alergias?", "Se las dices y las tiene en cuenta en cada plato. Marcamos los alérgenos, pero revisa siempre las etiquetas."],
      ["¿Usáis IA? ¿Y mis datos?", "Sí, para preparar y reorganizar tu semana. Usamos servicios de IA de Google, Anthropic y DeepInfra, a través de OpenRouter, que no guardan tus datos ni los usan para entrenar. Nunca les enviamos tu nombre ni tu email."],
      ["¿Cuánto cuesta?", "Tu primera semana es gratis, sin tarjeta. Después, 5,99 € al mes o 39,99 € al año. Si no te convence, no haces nada: no hay nada que cancelar."]
    ];
    root.classList.add("fq");
    root.innerHTML = Q.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
  };
})();
