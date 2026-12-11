{
  let still2 = function(picks) {
    setTop(picks[0]);
    mboard.set(picks);
    mboard.fill();
    setGuide(picks);
    showStep(1, true);
    ring.style.setProperty("--p", 0.62);
    mt.textContent = "14'";
    mtot.textContent = R2.eur(shopHTML(picks));
  };
  var still = still2;
  const $ = (s, r = document) => r.querySelector(s);
  const { wait, go } = R2;
  R5.faq($("#faq"));
  const bento = $(".bento"), tiles = [...bento.querySelectorAll(".bt")];
  const PRE = ["pollo-salsa-almendras-arroz", "curry-garbanzos-coco", "pisto-huevo", "lentejas-estofadas-verduras"].map(R2.week);
  const mdeck = $(".mdeck"), mboard = R2.board($(".mboard"));
  const ring = $(".mring"), rimg = $(".mring img"), mt = $(".mt"), msi = $(".msi"), mpaso = $(".mpaso");
  const mlines = $(".mlines"), mtot = $(".mtot b");
  const guide = (picks) => {
    const out = [];
    R2.plan(picks).order.forEach((it) => {
      out.push({ t: it.prep, id: it.d.id });
      out.push({ t: `${it.name}, al ${it.where === "ov" ? "horno" : "fuego"}`, id: it.d.id, heat: it.heat });
    });
    out.push({ t: "A los tuppers", id: picks[0] });
    return out;
  };
  let G = [];
  const showStep = (i, instant) => {
    [...msi.children].forEach((e, j) => {
      e.className = "ms" + (j < i ? " done" : j === i ? " now" : "");
      e.querySelector("i").textContent = j < i ? "✓" : j + 1;
    });
    msi.style.transition = instant ? "none" : "";
    msi.style.transform = `translateY(${(Math.floor(Math.round(msi.parentNode.clientHeight / 24) / 2) - i) * 24}px)`;
    mpaso.textContent = `Paso ${i + 1} de ${G.length}`;
    rimg.src = R2.img(G[i].id);
  };
  const setGuide = (picks) => {
    G = guide(picks);
    msi.innerHTML = G.map((g, j) => `<p class="ms"><i>${j + 1}</i>${g.t}</p>`).join("");
  };
  let k = 0, run = 0, on = false;
  const setTop = (id, enter) => {
    mdeck.innerHTML = `<article class="rc rc-back" style="--i:2"></article><article class="rc rc-back" style="--i:1"></article><article class="rc rc-top">${R2.cardHTML(R2.byId[id])}<span class="rc-stamp yes" aria-hidden="true">¡Esa!</span></article>`;
    if (enter) go($(".rc-top", mdeck), [{ transform: "translateY(6px) scale(.95)" }, { transform: "none" }], "bouncy");
  };
  const lit = (i) => {
    bento.classList.toggle("is-live", i >= 0);
    tiles.forEach((t, j) => t.classList.toggle("is-on", i === j));
  };
  const shopHTML = (picks) => {
    const L = R2.list(picks);
    mlines.innerHTML = L.items.slice(0, 7).map((i) => `<p><span>${i.n}</span><span>${R2.eur(i.cost)}</span></p>`).join("");
    return L.total;
  };
  async function cycle(my) {
    const picks = PRE[k % PRE.length], next = PRE[(k + 1) % PRE.length];
    const ok = () => my === run && on;
    lit(0);
    await wait(500);
    if (!ok()) return;
    const top = $(".rc-top", mdeck), st = $(".rc-stamp", top), from = top.getBoundingClientRect();
    $(".macts span:last-child").classList.remove("is-hit");
    void top.offsetWidth;
    $(".macts span:last-child").classList.add("is-hit");
    st.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "forwards" });
    await top.animate([{ transform: "none" }, { transform: "translateX(14px) rotate(4deg)", offset: 0.4 }, { transform: "translate(170%,-8%) rotate(26deg)" }], { duration: 620, easing: "cubic-bezier(.4,0,.5,1)", fill: "forwards" }).finished;
    if (!ok()) return;
    lit(1);
    setTop(next[0], true);
    mboard.clear();
    mboard.set(picks);
    const to = $(".mboard .b2-grid").getBoundingClientRect();
    const tgt = { left: to.left + to.width / 2 - 20, top: to.top + to.height / 2 - 27, width: 40, height: 54 };
    await Promise.all(picks.map((p, i) => R2.fly(from, tgt, { img: p, cls: "photo", delay: i * 90, dur: 640, arc: -40, rot: 10 - i * 10 })));
    if (!ok()) return;
    await mboard.drop({ stagger: 40 });
    await wait(120);
    await mboard.flip({ stagger: 45 });
    if (!ok()) return;
    lit(2);
    const total = shopHTML(picks);
    [...mlines.children].forEach((l, i) => go(l, [{ opacity: 0, transform: "translateX(-10px)" }, { opacity: 1, transform: "none" }], "snap", { delay: i * 110 }));
    await R2.count(mtot, total, 800);
    go(mtot, [{ transform: "scale(1.2)" }, { transform: "none" }], "wobbly");
    await wait(450);
    if (!ok()) return;
    lit(3);
    setGuide(picks);
    showStep(0, true);
    ring.style.setProperty("--p", 0);
    mt.textContent = "";
    for (let i = 0; i < G.length; i++) {
      if (!ok()) return;
      showStep(i);
      go(ring, [{ transform: "scale(.8)" }, { transform: "none" }], "wobbly");
      const g = G[i];
      if (g.heat) {
        const t0 = performance.now();
        await new Promise((res) => {
          const f = (t) => {
            const p = Math.min((t - t0) / 700, 1);
            ring.style.setProperty("--p", p);
            mt.textContent = `${Math.ceil(g.heat * (1 - p))}'`;
            p < 1 ? requestAnimationFrame(f) : res();
          };
          requestAnimationFrame(f);
        });
        await wait(120);
      } else {
        ring.style.setProperty("--p", 0);
        mt.textContent = "";
        await wait(i === G.length - 1 ? 300 : 750);
      }
    }
    await wait(1900);
    if (!ok()) return;
    lit(-1);
    k++;
    await wait(700);
    if (!ok()) return;
    cycle(my);
  }
  still2(PRE[0]);
  if (!R2.reduce()) R2.visible(bento, (v) => {
    on = v;
    if (v) {
      const my = ++run;
      setTimeout(() => {
        if (my === run) cycle(my);
      }, k ? 300 : 1400);
    } else {
      run++;
      lit(-1);
    }
  }, 0.3);
  const W = R5.WEEK;
  const bd = R2.board($("#v1"));
  bd.set(W);
  R6.shop($("#v2"), W, { logos: true });
  R6.cookDays($("#v3"), W, "split");
  R5.tuppers($("#v4"), W);
  const act = { v1: async () => {
    bd.clear();
    await bd.drop({ stagger: 60 });
    await R2.wait(150);
    await bd.flip({ stagger: 60 });
  } };
  document.querySelectorAll(".qa").forEach((s) => R5.on(s, async () => {
    s.classList.add("is-crossed");
    await R2.wait(R2.reduce() ? 0 : 650);
    s.classList.add("is-answered");
    const v = s.querySelector(".vis > div");
    act[v.id] && act[v.id]();
  }, 0.5));
}
addEventListener("DOMContentLoaded", () => {
  const $ = (q) => document.querySelector(q);
  R10.cause($("#st"));
});
addEventListener("DOMContentLoaded", () => {
  const $ = (q) => document.querySelector(q);
  R11.close($("#cl"));
  R13.phone($("#br"), "pages");
  R14.dock("island");
  R14.sign();
});
(() => {
  const KEY = "phc_tyFmZUvvWbnEmKreSrVEcLWqMY6toDD5NmP95nVSzUdi";
  const id = crypto.randomUUID && crypto.randomUUID() || String(Math.random()).slice(2);
  const send = (event, props = {}) => {
    const body = JSON.stringify({ api_key: KEY, event, distinct_id: id, properties: Object.assign({
      $process_person_profile: false,
      $current_url: location.origin + location.pathname,
      $referrer: document.referrer || "$direct",
      site: "web",
      lang: document.documentElement.lang,
      $screen_width: screen.width
    }, props) });
    try {
      navigator.sendBeacon("https://eu.i.posthog.com/i/v0/e/", new Blob([body], { type: "text/plain" }));
    } catch (e) {
    }
  };
  send("$pageview", { utm_source: new URLSearchParams(location.search).get("utm_source") || void 0 });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-store]");
    if (a) send("app_store_click", { where: a.closest(".dock") ? "dock" : a.closest("footer") ? "close" : "page" });
  });
})();
