addEventListener("DOMContentLoaded", () => {
  const dock = document.querySelector(".dock"), hero = document.querySelector(".hero");
  if (!dock || !hero) return;
  const fly = dock.hasAttribute("data-fly"), head = document.querySelector(".nav .appicon"), dic = dock.querySelector(".dock-ic");
  dock.style.setProperty("--dock-h", dock.offsetHeight + "px");
  hero.style.setProperty("--dock-h", dock.offsetHeight + "px");
  let inline = null;
  function travel(toDock) {
    if (!fly || !head || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = (toDock ? head : dic).getBoundingClientRect();
    requestAnimationFrame(() => setTimeout(() => {
      const b = (toDock ? dic : head).getBoundingClientRect();
      if (!b.width) return;
      const f = document.createElement("img");
      f.src = head.src;
      f.className = "flyicon";
      Object.assign(f.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px", borderRadius: toDock ? "50%" : "22.5%" });
      document.body.appendChild(f);
      (toDock ? dic : head).style.opacity = 0;
      const dx = a.left - b.left, dy = a.top - b.top, s = a.width / b.width;
      f.animate(
        [{ transform: `translate(${dx}px,${dy}px) scale(${s})`, transformOrigin: "0 0" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 40}px) scale(${(s + 1) / 2 * 1.15}) rotate(${toDock ? -12 : 12}deg)`, transformOrigin: "0 0", offset: 0.5 }, { transform: "none", transformOrigin: "0 0" }],
        { duration: 620, easing: "cubic-bezier(.3,.7,.3,1.1)" }
      ).finished.then(() => {
        (toDock ? dic : head).style.opacity = "";
        f.remove();
      });
    }, 60));
  }
  function update() {
    const fits = hero.offsetHeight <= innerHeight + 4;
    const now = fits && scrollY < 6;
    if (now === inline) return;
    const first = inline === null;
    inline = now;
    dock.classList.toggle("is-inline", now);
    if (fly) {
      dock.classList.toggle("no-ic", now);
      if (!first) travel(!now);
    }
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
  window.dockSay = (big, small) => {
    const t = dock.querySelector(".dock-t"), old = t.innerHTML;
    t.innerHTML = `${big}<small>${small}</small>`;
    dock.classList.add("is-cheer");
    dock.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 500, easing: "ease-out" });
    setTimeout(() => {
      dock.classList.remove("is-cheer");
    }, 1600);
    setTimeout(() => {
      t.innerHTML = old;
    }, 6e3);
  };
});
