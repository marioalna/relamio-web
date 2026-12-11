(function() {
  const R = window.R14 = {};
  R.dock = (mode) => {
    const dock = document.querySelector(".dock"), t = dock.querySelector(".dock-t");
    dock.classList.add("d14", "d14-" + mode);
    t.innerHTML = `<span class="dt-in">Empieza gratis<small>Sin tarjeta ni suscripción</small></span><span class="dt-st">Relamio<small class="dt-sub">Empieza gratis · sin tarjeta</small></span>`;
    if (mode !== "live") return;
    const sub = t.querySelector(".dt-sub"), bar = document.createElement("i");
    bar.className = "d14-bar";
    dock.prepend(bar);
    const qs = [...document.querySelectorAll(".qa")];
    const map = [
      [qs[0], "Tu semana, ya decidida"],
      [qs[1], "Al precio de tu súper"],
      [qs[2], "Cocinas los días que eliges"],
      [qs[3], "Calienta y come"],
      [document.querySelector("#st")?.closest("section"), "Se adapta si algo cambia"],
      [document.querySelector(".br2"), "Empieza gratis · sin tarjeta"],
      [document.querySelector("#faq")?.closest("section"), "Empieza gratis · sin tarjeta"]
    ].filter(([el]) => el);
    let cur = "Empieza gratis · sin tarjeta";
    const set = (txt) => {
      if (txt === cur) return;
      cur = txt;
      sub.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-6px)" }], { duration: 160, fill: "forwards" }).finished.then(() => {
        sub.textContent = txt;
        sub.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 220, fill: "forwards" });
      });
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) set(map.find(([el]) => el === e.target)[1]);
    }), { rootMargin: "-45% 0px -45% 0px" });
    map.forEach(([el]) => io.observe(el));
    const prog = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    };
    addEventListener("scroll", prog, { passive: true });
    prog();
  };
  R.sign = () => {
    const h = document.querySelector(".cl-h");
    if (!h) return;
    const p = document.createElement("p");
    p.className = "cl-brand";
    p.innerHTML = '<img src="/img/icon.png" alt="" width="34" height="34"><span>Relamio</span>';
    h.after(p);
  };
})();
