// Counts visits with Google Analytics, but only after the visitor said yes.
// Before a yes, nothing is loaded from Google and no cookie is set.
(() => {
  const ID = "G-5KGZXFWD3X";
  const KEY = "count-visits";

  let answer = null;
  try { answer = localStorage.getItem(KEY); } catch { /* the browser keeps nothing: ask again next time */ }
  // A browser that says "do not track me" has answered already
  if (!answer && (navigator.globalPrivacyControl || navigator.doNotTrack === "1")) answer = "no";

  function start() {
    window["ga-disable-" + ID] = false;
    if (window.gtag) return;
    window.dataLayer = [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.append(script);
  }

  function stop() {
    window["ga-disable-" + ID] = true;
    for (const cookie of document.cookie.split("; ")) {
      const name = cookie.split("=")[0];
      if (!name.startsWith("_ga")) continue;
      document.cookie = `${name}=; path=/; max-age=0`;
      document.cookie = `${name}=; path=/; domain=${location.hostname}; max-age=0`;
    }
  }

  function choose(value) {
    answer = value;
    try { localStorage.setItem(KEY, value); } catch { /* it counts for this page only */ }
    if (value === "yes") start(); else stop();
    document.querySelector(".ask-count")?.remove();
    show();
  }

  function button(text, value) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "button";
    b.textContent = text;
    b.addEventListener("click", () => choose(value));
    return b;
  }

  // The privacy page shows the answer and lets the visitor change it
  function show() {
    const place = document.querySelector("#count-choice");
    if (!place) return;
    const text = document.createElement("p");
    text.setAttribute("role", "status");
    text.textContent = answer === "yes" ? "Your answer now: yes, your visit is counted." : "Your answer now: no, your visit is not counted.";
    place.replaceChildren(text, answer === "yes" ? button("Stop counting my visits", "no") : button("You may count my visits", "yes"));
  }

  function ask() {
    const box = document.createElement("section");
    box.className = "ask-count";
    box.setAttribute("aria-label", "Counting visits");
    const text = document.createElement("p");
    text.innerHTML = 'May we count your visit? It uses Google Analytics and its cookies. <a href="privacy.html">What is counted</a>';
    const row = document.createElement("div");
    row.append(button("Yes", "yes"), button("No", "no"));
    box.append(text, row);
    document.body.append(box);
  }

  if (answer === "yes") start();
  show();
  if (!answer && !document.querySelector("#count-choice")) ask();
})();
