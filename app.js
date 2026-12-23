"use strict";
(function () {
  var $ = function (i) { return document.getElementById(i); }, T = window.TEL, A = window.AWARIE, POLA = ["woda", "gaz", "prad", "adm", "fach"];
  var ILE = { woda: "Zawór wody", gaz: "Zawór gazu", prad: "Bezpieczniki" };
  var S = { /* rysunki */
    kropla: '<path d="M24 5c8 10 13 17 13 24a13 13 0 0 1-26 0C11 22 16 15 24 5z"/><path d="M18 30a6 6 0 0 0 6 6"/>',
    gaz: '<path d="M8 33h32v8H8zM16 33v-4h16v4"/><path d="M17 22c-4-5 3-7 0-13M25 22c-4-5 3-7 0-13M33 22c-4-5 3-7 0-13"/>',
    czad: '<circle cx="24" cy="24" r="18"/><path d="M21 19a6 6 0 1 0 0 10"/><circle cx="30" cy="24" r="5"/>',
    ogien: '<path d="M25 4c2 9 13 13 13 25a14 14 0 0 1-28 0c0-6 4-9 5-14 4 2 5 5 5 8 4-5 6-11 5-19z"/><path d="M24 42c-8-4-5-10 0-14 5 4 8 10 0 14z"/>',
    prad: '<path d="M27 4 10 27h12l-2 17 18-24H26z"/>',
    rura: '<path d="M5 12h16a12 12 0 0 1 12 12v5M5 24h12a5 5 0 0 1 5 5M18 29h19v7H18z"/><path d="M5 9v18M24 41v2M31 41v2"/>',
    zimno: '<path d="M24 5v38M8 14l32 20M40 14 8 34M19 8l5 5 5-5M19 40l5-5 5 5"/>',
    winda: '<rect x="8" y="5" width="32" height="38" rx="3"/><path d="M24 5v38M13 27l3-4 3 4M29 23l3 4 3-4"/>',
    wiatr: '<path d="M5 18h25a6 6 0 1 0-6-6M5 26h33a6 6 0 1 1-6 6M5 34h16a5 5 0 1 1-5 5"/>',
    szyba: '<rect x="7" y="6" width="34" height="36" rx="2"/><path d="m24 6-4 12 8 5-5 8 3 11M20 18 7 22M28 23l13-5"/>',
    pralka: '<rect x="8" y="5" width="32" height="38" rx="4"/><circle cx="24" cy="28" r="9"/><path d="M14 12h6M33 12h1"/>',
    klucz: '<circle cx="16" cy="17" r="10"/><path d="m23 24 18 18M34 35l5-5M29 30l4-4"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + S[k] + "</svg>"; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function tel(x, g) { return '<a' + (g ? ' class="g' + (g === 2 ? " al" : "") + '"' : "") + ' href="tel:' + esc(x.t.replace(/[^\d+]/g, "")) + '"><span><b>' + esc(x.n) + "</b>" + (x.o ? "<small>" + esc(x.o) + "</small>" : "") + "</span><strong>" + esc(x.t) + "</strong></a>"; }
  var dom = {}; try { dom = JSON.parse(localStorage.getItem("awaria_dom") || "{}") || {}; } catch (e) {}
  function zapisz() { try { localStorage.setItem("awaria_dom", JSON.stringify(dom)); return true; } catch (e) { return false; } }

  $("kafle").innerHTML = A.map(function (a) { return '<a href="#' + a.k + '"' + (/^(gaz|czad|ogien)$/.test(a.k) ? ' class="p"' : "") + ">" + svg(a.i) + "<b>" + a.t + "</b><span>" + a.d + "</span></a>"; }).join("");
  $("numery").innerHTML = ["112", "992", "991", "998", "woda", "woda2", "woda3", "cieplo", "cieplo2"].map(function (k, i) { return tel(T[k], !i); }).join("");
  $("admin").innerHTML = window.ADMIN.map(function (x) { return tel(x); }).join("");

  function gmina() { return window.GMINY.filter(function (g) { return g.k === dom.gmina; })[0] || window.GMINY[0]; }
  $("gminy").innerHTML = window.GMINY.filter(function (g) { return g.l && g.l.length; }).map(function (g) { return "<details><summary>" + esc(g.n) + '</summary><div class="tel">' + g.l.map(function (x) { return tel(x); }).join("") + "</div></details>"; }).join("");
  function awaria(a) {
    var moje = [];
    a.dom.forEach(function (k) { if (dom[k]) moje.push("<p><b>" + ILE[k] + ":</b> " + esc(dom[k]) + "</p>"); });
    var inne = (Array.isArray(dom.inne) ? dom.inne : []).filter(function (x) { return x.w; });
    var gm = gmina(), wod = a.k === "woda" || a.k === "kanal";
    var t = (wod && gm.l ? gm.l : a.tel.map(function (k) { return T[k]; })).map(function (x, i) { return tel(x, i ? 0 : /^(gaz|czad|ogien)$/.test(a.k) ? 2 : x.t !== "112"); }), pilna = /^(gaz|czad|ogien)$/.test(a.k), wl = [];
    if (wod && gm.l && !gm.l.length) t.push('<p class="c">Nie mamy numeru dla Twojej miejscowości. Zadzwoń do urzędu gminy.</p>');
    if (a.adm && dom.adm) wl.push(tel({ n: "Moja administracja", o: "Z zakładki Mój dom", t: dom.adm }));
    if (dom.fach && !pilna) wl.push(tel({ n: "Mój fachowiec", o: "Z zakładki Mój dom", t: dom.fach }));
    var tele = '<div class="tel">' + t.concat(wl).join("") + "</div>";
    $("opis").innerHTML = '<a class="wroc" href="#start">‹ Wszystkie awarie</a><div class="tyt">' + svg(a.i) + "<h2>" + a.t + "</h2></div>" +
      (pilna ? (a.k === "gaz" ? '<p class="c">Dzwoń dopiero na zewnątrz:</p>' : "") + '<div class="tel">' + t[0] + "</div>" : "") +
      (a.pilne ? '<p class="pilne">' + a.pilne + "</p>" : "") +
      (moje.length ? '<div class="karta">' + moje.join("") + "</div>" : "") +
      '<ol class="kroki">' + a.kroki.map(function (k) { return "<li>" + k + "</li>"; }).join("") + "</ol><h3>Do kogo dzwonić</h3><p>" + a.kto + "</p>" + (wod ? '<label for="gmina">Numery dla miejscowości:<select id="gmina">' + window.GMINY.map(function (g) { return '<option value="' + g.k + '"' + (g === gm ? " selected" : "") + ">" + esc(g.n) + "</option>"; }).join("") + "</select></label>" : "") + tele + (inne.length ? '<div class="karta"><h3>Moje informacje</h3>' + inne.map(function (x) { return "<p><b>" + esc(x.n || "Notatka") + ":</b> " + esc(x.w) + "</p>"; }).join("") + "</div>" : "") + (window.FACHOWCY ? window.FACHOWCY(a.k) : "") +
      (a.dom.length && !a.dom.some(function (k) { return dom[k]; }) ? '<p class="c">Nie wiesz, gdzie są zawory lub bezpieczniki? <a href="#dom">Zapisz to w „Mój dom”</a>, zanim będzie potrzebne.</p>' : "");
  }
  function pokaz() {
    var h = location.hash.slice(1), a = A.filter(function (x) { return x.k === h; })[0], w = a ? "opis" : /^(numery-tel|dom|fachowcy|konto|kawa)$/.test(h) ? h : "start";
    if (a) awaria(a);
    ["start", "opis", "numery-tel", "dom", "fachowcy", "konto", "kawa"].forEach(function (i) { $(i).hidden = i !== w; });
    document.querySelectorAll("nav a").forEach(function (n) { var on = n.getAttribute("href") === "#" + (a || w === "kawa" ? "start" : w === "konto" ? "fachowcy" : w); if (on) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current"); });
    scrollTo(0, 0);
  }
  addEventListener("hashchange", pokaz);
  addEventListener("fachowcy", function () { var h = location.hash.slice(1); A.forEach(function (x) { if (x.k === h) awaria(x); }); });
  POLA.forEach(function (k) {
    var e = $("p-" + k); e.value = dom[k] || "";
    e.addEventListener("input", function () { dom[k] = e.value.trim(); $("zap").textContent = zapisz() ? "Zapisane w tym telefonie." : "Nie udało się zapisać w tej przeglądarce."; });
  });
  /* ---- mikrofon: mowa na tekst; przycisk jest tylko tam, gdzie przeglądarka to umie ---- */
  var Mowa = window.SpeechRecognition || window.webkitSpeechRecognition, slucham = null;
  window.MIK = function (gdzie, dom_) {
    if (!Mowa) return;
    gdzie.querySelectorAll("input[data-mik]").forEach(function (e) {
      e.removeAttribute("data-mik"); var w = document.createElement("i"), b = document.createElement("button"); w.className = "mk"; e.parentNode.insertBefore(w, e); w.append(e, b); var m = document.createElement("small"); m.className = "mki"; m.setAttribute("role", "status"); w.after(m); var info = function (t) { m.textContent = t; };
      b.type = "button"; b.className = "mik"; b.setAttribute("aria-label", "Powiedz zamiast pisać"); b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<svg viewBox="0 0 48 48" width="26" height="26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><rect x="17" y="5" width="14" height="24" rx="7"/><path d="M10 22a14 14 0 0 0 28 0M24 36v7M16 43h16"/></svg>';
      b.addEventListener("click", function (ev) {
        ev.preventDefault(); if (slucham) { var st = slucham, ten = st.b === b; slucham = null; st.r.abort(); st.b.setAttribute("aria-pressed", "false"); if (ten) { info(""); return; } }
        var czas = setTimeout(function () { if (slucham === moj) { slucham = null; r.abort(); b.setAttribute("aria-pressed", "false"); info("Nic nie usłyszałem. Dotknij mikrofonu i powiedz jeszcze raz."); } }, 12000), r = new Mowa(), moj = { r: r, b: b }, wynik = false; slucham = moj; r.lang = "pl-PL"; r.interimResults = false; r.maxAlternatives = 1;
        r.onresult = function (x) {
          var t = x.results[0][0].transcript.trim(), max = e.maxLength > 0 ? e.maxLength : 200; wynik = true;
          if (e.type === "tel") { t = t.replace(/\D/g, ""); if (t.length < 3) { info("Nie usłyszałem numeru. Powiedz same cyfry."); return; } e.value = t.slice(0, 15); }
          else { t = t.charAt(0).toUpperCase() + t.slice(1); e.value = (e.value.trim() ? e.value.trim() + " " + t : t).slice(0, max); }
          info((dom_ ? "Zapisane" : "Wpisane") + ". Sprawdź, czy się zgadza."); e.dispatchEvent(new Event("input", { bubbles: true }));
        };
        r.onerror = function (x) { if (x.error === "aborted") return; wynik = true; info(/not-allowed|service/.test(x.error) ? "Mikrofon jest zablokowany. Zezwól na niego w ustawieniach strony." : x.error === "network" ? "Mikrofon potrzebuje internetu. Wpisz tekst ręcznie." : "Nic nie usłyszałem. Dotknij mikrofonu i powiedz jeszcze raz."); };
        r.onend = function () { clearTimeout(czas); b.setAttribute("aria-pressed", "false"); if (slucham === moj) slucham = null; if (!wynik && m.textContent === "Słucham. Mów teraz.") info(""); };
        try { r.start(); b.setAttribute("aria-pressed", "true"); info("Słucham. Mów teraz."); } catch (x) { slucham = null; info("Mikrofon teraz nie działa. Wpisz tekst ręcznie."); }
      });
    });
  };
  addEventListener("hashchange", function () { if (slucham) { var st = slucham; slucham = null; st.r.abort(); } });

  /* ---- własne pola ---- */
  function rysujInne() {
    var l = Array.isArray(dom.inne) ? dom.inne : []; $("inne").innerHTML = l.map(function (x, i) {
      return '<div class="inne"><label for="in-' + i + '">Nazwa<input data-mik id="in-' + i + '" data-i="' + i + '" data-p="n" maxlength="40" autocomplete="off" placeholder="np. Numer polisy"></label><label for="iw-' + i + '">Treść<input data-mik id="iw-' + i + '" data-i="' + i + '" data-p="w" maxlength="200" autocomplete="off"></label><button class="link" type="button" data-us="' + i + '">Usuń to pole</button></div>';
    }).join(""); l.forEach(function (x, i) { $("in-" + i).value = x.n || ""; $("iw-" + i).value = x.w || ""; });
    $("dodaj").hidden = l.length >= 10; window.MIK($("inne"), 1);
  }
  function zapiszInfo() { $("zap").textContent = zapisz() ? "Zapisane w tym telefonie." : "Nie udało się zapisać w tej przeglądarce."; }
  $("dodaj").addEventListener("click", function () { if (!Array.isArray(dom.inne)) dom.inne = []; dom.inne.push({ n: "", w: "" }); rysujInne(); $("in-" + (dom.inne.length - 1)).focus(); });
  $("inne").addEventListener("input", function (e) { var x = dom.inne[e.target.dataset.i]; if (!x) return; x[e.target.dataset.p] = e.target.value.trim(); zapiszInfo(); });
  $("inne").addEventListener("click", function (e) { var b = e.target.closest("[data-us]"); if (!b) return; dom.inne.splice(+b.dataset.us, 1); rysujInne(); zapiszInfo(); $("dodaj").focus(); });
  window.MIK($("f"), 1); $("mikinfo").hidden = !Mowa; rysujInne();
  $("f").addEventListener("submit", function (e) { e.preventDefault(); });
  $("wyczysc").addEventListener("click", function () { dom = dom.gmina ? { gmina: dom.gmina } : {}; POLA.forEach(function (k) { $("p-" + k).value = ""; }); rysujInne(); zapisz(); $("zap").textContent = "Wyczyszczone."; });
  if (dom.adres) { delete dom.adres; zapisz(); } /* pole usunięte */
  $("f").addEventListener("submit", function (e) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); $("zap").textContent = zapisz() ? "Zapisane w tym telefonie." : "Nie udało się zapisać w tej przeglądarce."; });
  $("opis").addEventListener("change", function (e) { if (e.target.id !== "gmina") return; dom.gmina = e.target.value; zapisz(); var y = scrollY; pokaz(); scrollTo(0, y); $("gmina").focus({ preventScroll: true }); });
  try { localStorage.removeItem("awaria_duze"); } catch (e) {}
  pokaz();
  if ("serviceWorker" in navigator && /(^localhost|radomskolastminute\.pl)$/.test(location.hostname)) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
