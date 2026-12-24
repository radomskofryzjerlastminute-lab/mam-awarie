"use strict";
(function () {
  var $ = function (i) { return document.getElementById(i); }, T = window.TEL, A = window.AWARIE, POLA = ["woda", "gaz", "prad", "adm", "fach"];
  var ILE = { woda: "Zawór wody", gaz: "Zawór gazu", prad: "Bezpieczniki" };
  var S = { /* kolorowe rysunki */
    alarm: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 28v-4a17 17 0 0 1 34 0v4" fill="none" stroke="#26313d" stroke-width="4"/><rect x="3" y="25" width="10" height="15" rx="4" fill="#2f7fd6"/><rect x="35" y="25" width="10" height="15" rx="4" fill="#2f7fd6"/><path d="M40 39c0 4-4 6-10 6" fill="none" stroke="#26313d" stroke-width="3"/><circle cx="28" cy="44" r="3" fill="#ffc62e"/></svg>',
    kropla: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 9h15a9 9 0 0 1 9 9v3h-8v-2a2 2 0 0 0-2-2H6z" fill="#8a9aab"/><path d="M4 6h5v14H4z" fill="#5d6d7e"/><path d="M20 20h12v4H20z" fill="#5d6d7e"/><path d="M26 27s7 7.500 7 12a7 7 0 0 1-14 0c0-4.500 7-12 7-12z" fill="#2f9be6"/><path d="M39 22s4 4.300 4 7a4 4 0 0 1-8 0c0-2.700 4-7 4-7z" fill="#8bcbf7"/></svg>',
    gaz: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 33h34v9H7z" fill="#5d6d7e" /><circle cx="14" cy="37.500" r="2" fill="#fff"/><circle cx="24" cy="37.500" r="2" fill="#fff"/><path d="M13 29h22v4H13z" fill="#26313d"/><path d="M24 5c1 6 8 9 8 16a8 8 0 0 1-16 0c0-3 2-5 3-8 2 1 3 3 3 5 2-4 3-8 2-13z" fill="#2f8fe6"/><path d="M24 17c0 3 4 4 4 7.500a4 4 0 0 1-8 0c0-3 4-4.500 4-7.500z" fill="#a9ddff"/></svg>',
    czad: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 41c-6-3-6-10-1-12-3-6 2-12 8-10 1-7 12-9 15-2 7-1 10 6 6 10 5 3 3 12-4 14z" fill="#8c98a5"/><text x="24" y="36" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="700" font-size="14" fill="#fff">CO</text></svg>',
    ogien: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M25 3c2 10 15 14 15 27a16 16 0 0 1-32 0c0-7 5-10 6-16 4 2 6 5 6 9 4-6 6-12 5-20z" fill="#f4511e"/><path d="M24 22c1 5 8 7 8 14a8 8 0 0 1-16 0c0-6 7-8 8-14z" fill="#ffc62e"/></svg>',
    prad: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4a14 14 0 0 1 8 25.500c-1.500 1.100-2 2.500-2 4.500H18c0-2-.5-3.400-2-4.500A14 14 0 0 1 24 4z" fill="#ffd23f"/><path d="M18 36h12v3a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" fill="#5d6d7e"/><path d="M26 9l-8 12h5l-1 8 8-12h-5z" fill="#26313d"/></svg>',
    rura: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20h32l-3 13a7 7 0 0 1-7 5H18a7 7 0 0 1-7-5z" fill="#cfd8e0"/><path d="M5 16h38v6H5z" fill="#8a9aab"/><path d="M12 25h24l-1.500 6h-21z" fill="#7a5a3a"/><path d="M20 38h8v6h-8z" fill="#5d6d7e"/><path d="M22 4h4v9h-4z" fill="#8a5a2b"/><path d="M16 17c0-5 3-6 8-6s8 1 8 6z" fill="#e4572e"/></svg>',
    zimno: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="14" width="7" height="26" rx="3" fill="#cfd8e0"/><rect x="15.500" y="14" width="7" height="26" rx="3" fill="#cfd8e0"/><rect x="25" y="14" width="7" height="26" rx="3" fill="#cfd8e0"/><path d="M4 18h31v4H4zM4 32h31v4H4z" fill="#8a9aab"/><circle cx="35" cy="14" r="11" fill="#2f9be6"/><path d="M35 7v14M29 10.500l12 7M41 10.500l-12 7" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg>',
    winda: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="4" width="34" height="40" rx="4" fill="#5d6d7e"/><path d="M12 13h11v27H12zM25 13h11v27H25z" fill="#cfd8e0"/><path d="M17 9l2.500-3L22 9zM26 6l2.500 3L31 6z" fill="#ffd23f"/><circle cx="24" cy="21" r="4" fill="#e4572e"/><path d="M17 40v-7a7 7 0 0 1 14 0v7z" fill="#e4572e"/></svg>',
    wiatr: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 14 6 28v14h36V28z" fill="#ffe0a8"/><path d="M3 28 24 11l21 17-3 4-18-14L6 32z" fill="#e4572e"/><path d="M20 31h8v11h-8z" fill="#8a5a2b"/><path d="M4 9h20a4 4 0 1 0-4-4M30 11h9a4 4 0 1 1-4 4" fill="none" stroke="#2f9be6" stroke-width="3" stroke-linecap="round"/></svg>',
    szyba: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="4" width="38" height="40" rx="3" fill="#b5784a"/><path d="M10 9h28v30H10z" fill="#bfe5fb"/><path d="M24 24 14 13l-4 3 9 8-9 6 4 5 9-6 1 10h5l-1-10 8 6 3-5-9-5 9-7-4-5-8 8 1-12h-5z" fill="#5fa9d6"/><path d="m24 19 2 4 5 1-4 3 1 5-4-3-5 3 2-5-4-3 5-1z" fill="#fff"/></svg>',
    pralka: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="4" width="34" height="40" rx="4" fill="#e6ebf0"/><path d="M7 8a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v6H7z" fill="#8a9aab"/><circle cx="34" cy="9" r="2" fill="#ffd23f"/><path d="M12 7.500h9v3h-9z" fill="#fff"/><circle cx="24" cy="28" r="11" fill="#5d6d7e"/><circle cx="24" cy="28" r="8" fill="#8bcbf7"/><path d="M16 28c3-3 5 2 8 0s5-2 8 0a8 8 0 0 1-16 0z" fill="#2f9be6"/></svg>',
    klucz: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 4h22v40H10z" fill="#b5651d"/><path d="M14 9h14v12H14zM14 26h14v13H14z" fill="#d98a3d"/><circle cx="27.500" cy="24" r="2" fill="#ffd23f"/><circle cx="36" cy="22" r="7" fill="#ffc62e"/><circle cx="36" cy="22" r="2.600" fill="#fff"/><path d="M34 28h4v14h-4zM38 33h4v3h-4zM38 38h3v3h-3z" fill="#ffc62e"/></svg>'
  }, TELI = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h3l2 5-2.500 1.700a12 12 0 0 0 5.800 5.800L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/></svg>';
  function svg(k) { return S[k]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function tel(x, g) { return '<a' + (g ? ' class="g' + (g === 2 ? " al" : "") + '"' : "") + ' href="tel:' + esc(x.t.replace(/[^\d+]/g, "")) + '"><span><b>' + esc(x.n) + "</b>" + (x.o ? "<small>" + esc(x.o) + "</small>" : "") + "</span><strong>" + TELI + esc(x.t) + "</strong></a>"; }
  var dom = {}; try { dom = JSON.parse(localStorage.getItem("awaria_dom") || "{}") || {}; } catch (e) {}
  function zapisz() { try { localStorage.setItem("awaria_dom", JSON.stringify(dom)); return true; } catch (e) { return false; } }

  $("kafle").innerHTML = A.map(function (a) { return '<a href="#' + a.k + '" title="' + a.d + '"' + (/^(gaz|czad|ogien)$/.test(a.k) ? ' class="p"' : "") + ">" + svg(a.i) + "<b>" + a.t + "</b></a>"; }).join("");
  $("numery").innerHTML = [["alarm", "112"], ["gaz", "992"], ["prad", "991"], ["ogien", "998"], ["kropla", "woda", "woda2", "woda3"], ["zimno", "cieplo", "cieplo2"]].map(function (r) { var x = T[r[1]]; return '<div class="nrk' + (r[1] === "112" ? " g" : "") + '">' + svg(r[0]) + "<p><b>" + esc(x.n) + "</b><small>" + esc(x.o) + "</small></p><div>" + r.slice(1).map(function (k) { return '<a href="tel:' + (T[k].t.length > 3 ? "+48" : "") + T[k].t.replace(/\D/g, "") + '">' + TELI + esc(T[k].t) + "</a>"; }).join("") + "</div></div>"; }).join("");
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
