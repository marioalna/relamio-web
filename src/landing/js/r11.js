window.R11 = (() => {
  const R = {}, { wait, go } = R2;
  const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie"];
  const DISH = ["pollo-salsa-almendras-arroz", "lentejas-estofadas-verduras", "lasana-verduras", "albondigas-tomate", "pisto-huevo"];
  const img = (id) => `/img/${id}.jpg`;
  R.week = (root, o = {}) => {
    root.classList.add("fw");
    root.innerHTML = `<button type="button" class="fw-apple" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.9-4.1zM13.9 5.2c.7-.8 1.2-2 1-3.2-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1.1 3.1 1.2.1 2.3-.6 3-1.4z"/></svg>Continuar con Apple</button>
      <div class="fw-days">${DAYS.map((d, i) => `<div class="fw-d"><b>${d}</b><span><img src="${img(DISH[i])}" alt=""></span></div>`).join("")}</div>
      <div class="fw-ok"><p><i></i>Sin tarjeta</p><p><i></i>Nada que cancelar</p></div>
      ${o.price ? `<div class="fw-pr"><p class="fw-big">Después, <b><em>0,77 €</em> a la semana</b></p><p class="fw-small">Plan anual, 39,99 €. O 5,99 € al mes.</p></div>` : ""}`;
    const btn = root.querySelector(".fw-apple"), days = [...root.querySelectorAll(".fw-d")], oks = [...root.querySelectorAll(".fw-ok p")];
    const pr = root.querySelector(".fw-pr"), num = root.querySelector(".fw-big em");
    const reset = () => {
      root.classList.remove("in", "pr");
      days.forEach((d) => d.classList.remove("on"));
      oks.forEach((p) => p.classList.remove("on"));
    };
    R7.loop(root, async (alive, still) => {
      if (still) {
        root.classList.add("in", "pr");
        days.forEach((d) => d.classList.add("on"));
        oks.forEach((p) => p.classList.add("on"));
        return;
      }
      reset();
      await wait(500);
      btn.classList.add("tapped");
      await go(btn, [{ transform: "scale(1)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }], "snap");
      btn.classList.remove("tapped");
      root.classList.add("in");
      await wait(250);
      for (const d of days) {
        if (!alive()) return;
        d.classList.add("on");
        go(d.querySelector("span"), [{ transform: "scale(.4) rotate(-8deg)", opacity: 0 }, { transform: "none", opacity: 1 }], "bouncy");
        await wait(170);
      }
      await wait(350);
      for (const p of oks) {
        if (!alive()) return;
        p.classList.add("on");
        go(p, [{ transform: "scale(.8)" }, { transform: "none" }], "wobbly");
        await wait(260);
      }
      if (pr) {
        await wait(700);
        root.classList.add("pr");
        R2.count(num, 0.77, 900);
      }
      await wait(pr ? 4200 : 3400);
    }, 600);
  };
  R.close = (root) => {
    const Q = [...document.querySelectorAll(".qa .q")].map((p) => p.textContent).slice(0, 4);
    const dock = document.querySelector(".dock");
    if (dock) new IntersectionObserver(([e]) => dock.classList.toggle("away", e.isIntersecting), { threshold: 0.25 }).observe(root.closest("footer") || root);
    root.classList.add("cl");
    root.innerHTML = `<div class="cl-q">${Q.map((q) => `<p>${q}</p>`).join("")}</div><h2 class="cl-h">Tu semana, resuelta.</h2>`;
    const ps = [...root.querySelectorAll(".cl-q p")], h = root.querySelector(".cl-h");
    if (R2.reduce()) {
      root.classList.add("done");
      ps.forEach((p) => p.classList.add("x"));
      return;
    }
    let ran = false;
    R2.visible(root, async (v) => {
      if (!v || ran) return;
      ran = true;
      for (const p of ps) {
        await wait(260);
        p.classList.add("x");
      }
      await wait(450);
      root.classList.add("done");
      go(h, [{ transform: "translateY(18px) scale(.96)", opacity: 0 }, { transform: "none", opacity: 1 }], "bouncy");
    }, 0.5);
  };
  return R;
})();
