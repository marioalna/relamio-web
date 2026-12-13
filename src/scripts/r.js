// The invite page (/r?c=CODE): reads the code, fills the deep link and the copyable code.
(() => {
  const c = (new URLSearchParams(location.search).get("c") || "").trim().toUpperCase();
  const ok = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(c);
  const $ = (s) => document.querySelector(s);
  if (ok) {
    document.body.classList.add("has-code");
    $(".ri-open").href = "relamio://r?c=" + c;
    const b = $(".ri-code"), t = $(".ri-copy");
    b.querySelector("b").textContent = c;
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(c);
        t.textContent = "Copiado";
      } catch (e) {
        const r = document.createRange();
        r.selectNodeContents(b.querySelector("b"));
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        t.textContent = "Cópialo";
      }
      setTimeout(() => (t.textContent = "Toca para copiar"), 2200);
    });
  }
  RL.send("$pageview", Object.assign({ ct: RL.ct }, RL.utm()));
  addEventListener("click", (e) => {
    if (e.target.closest("a[data-store]")) RL.send("app_store_click", { where: "invite", ct: RL.ct });
  });
})();
