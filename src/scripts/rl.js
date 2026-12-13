// Every page loads this first (in <head>): App Store links with the campaign (ct),
// the Android waitlist form and the cookieless beacon. Nothing is stored on the device:
// the campaign travels in the URL of internal links (?ct=), so "no cookies, nothing stored" stays true.
(() => {
  // Apple "provider token" (App Store Connect › App Analytics › Campaigns). Until it is set,
  // links carry only ct and mt: Apple ignores ct without pt, which is harmless.
  const PT = "PT_PENDIENTE";
  const STORE = "https://apps.apple.com/es/app/relamio/id6826261326";
  const API = "https://api.relamio.com/v1/waitlist";
  const CONSENT = "2026-12-13"; // version of the waitlist text shown next to the form
  const KEY = "phc_tyFmZUvvWbnEmKreSrVEcLWqMY6toDD5NmP95nVSzUdi";

  const html = document.documentElement;
  const q = new URLSearchParams(location.search);
  const clean = (v) => (v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
  // A page can force its campaign (the invite page: <html data-ct="invite">), except a creator's
  // link (cr-<handle>, marketing/departments/distribution/channels/creators.md), which keeps its own.
  const asked = clean(q.get("ct")) || clean(q.get("utm_campaign")) || clean(q.get("utm_source"));
  const ct = (asked.startsWith("cr-") && asked) || clean(html.dataset.ct) || asked || "web";
  const android = /Android/i.test(navigator.userAgent);
  if (android) html.classList.add("is-android");

  const store = () => STORE + "?" + (PT !== "PT_PENDIENTE" ? "pt=" + PT + "&" : "") + "ct=" + ct + "&mt=8";

  // Cookieless beacon, no person profiles.
  const id = (crypto.randomUUID && crypto.randomUUID()) || String(Math.random()).slice(2);
  const send = (event, props = {}) => {
    const body = JSON.stringify({ api_key: KEY, event, distinct_id: id, properties: Object.assign({
      $process_person_profile: false,
      $current_url: location.origin + location.pathname,
      $referrer: document.referrer || "$direct",
      site: "web",
      lang: html.lang,
      $screen_width: screen.width,
    }, props) });
    try { navigator.sendBeacon("https://eu.i.posthog.com/i/v0/e/", new Blob([body], { type: "text/plain" })); } catch (e) {}
  };
  const utm = () => {
    const o = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach((k) => { if (q.get(k)) o[k] = q.get(k); });
    return o;
  };

  // Links: App Store ones get the campaign; internal ones carry it to the next page.
  const fix = (a) => {
    if (!a || !a.href) return;
    const u = new URL(a.href, location.href);
    if (u.hostname === "apps.apple.com") a.href = store();
    else if (ct !== "web" && u.origin === location.origin && u.pathname !== location.pathname && !u.searchParams.has("ct")) {
      u.searchParams.set("ct", ct);
      a.href = u.pathname + u.search + u.hash;
    }
  };
  const fixAll = () => document.querySelectorAll("a[href]").forEach(fix);
  addEventListener("click", (e) => fix(e.target.closest && e.target.closest("a[href]")), true);

  // Android waitlist: one field, fetch (no form submit, CSP keeps form-action 'none').
  const form = (fid) => {
    const w = document.createElement("div");
    w.className = "wl";
    if (fid) w.id = fid;
    w.innerHTML = '<p class="wl-t">Relamio aún no está en Android. Te escribimos una vez, cuando salga. <a href="/privacidad#android">Privacidad</a></p>' +
      '<form class="wl-f"><input type="email" name="email" required autocomplete="email" placeholder="Tu correo" aria-label="Tu correo"><button type="submit">Avísame</button></form>' +
      '<p class="wl-m" role="status" aria-live="polite"></p>';
    const f = w.querySelector("form"), b = f.querySelector("button"), m = w.querySelector(".wl-m");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (b.disabled) return;
      b.disabled = true;
      m.textContent = "";
      let r;
      try {
        r = await fetch(API, { method: "POST", credentials: "omit", body: new URLSearchParams({ email: f.email.value.trim(), platform: "android", source: ct, consent: CONSENT }) });
      } catch (err) {}
      if (r && r.status === 201) {
        w.innerHTML = '<p class="wl-ok" role="status">Hecho. Te avisamos cuando salga.</p>';
        send("android_waitlist_joined", { source: ct });
        return;
      }
      m.textContent = r && r.status === 422 ? "Revisa el correo." : "No se ha podido guardar. Prueba más tarde.";
      b.disabled = false;
    });
    return w;
  };
  // [data-wl]: always a form. [data-wl-android]: a form on Android, nothing elsewhere.
  // a[data-swap]: an App Store badge that becomes the form on Android.
  // [data-wl-ask]: on other devices, a discreet "¿Android? Avísame" that reveals the form.
  const mount = () => {
    document.querySelectorAll("[data-wl]").forEach((el) => el.replaceWith(form(el.id)));
    document.querySelectorAll("[data-wl-android]").forEach((el) => android ? el.replaceWith(form(el.id)) : el.remove());
    if (android) document.querySelectorAll("a[data-swap]").forEach((el) => el.replaceWith(form()));
    document.querySelectorAll("[data-wl-ask]").forEach((el) => {
      if (android) return el.remove();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wl-ask";
      btn.textContent = "¿Android? Avísame";
      btn.onclick = () => {
        const w = form();
        btn.replaceWith(w);
        w.querySelector("input").focus();
      };
      el.replaceWith(btn);
    });
    fixAll();
  };
  addEventListener("DOMContentLoaded", mount);
  addEventListener("load", fixAll);

  window.RL = { ct, android, store, send, utm, mount };
})();
