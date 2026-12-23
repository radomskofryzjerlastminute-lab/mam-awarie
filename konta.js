"use strict";
/* Fachowcy: lista, konto, panel administratora. Bez adresu bazy w config.js działa wersja próbna (dane tylko w pamięci strony). */
(function () {
  var C = window.AW, PROBA = !C.url, $ = function (i) { return document.getElementById(i); };
  var B = { hydraulik: "Hydraulik", elektryk: "Elektryk", slusarz: "Ślusarz", piece: "Serwis pieców", kominiarz: "Kominiarz", dekarz: "Dekarz", szklarz: "Szklarz", agd: "Naprawa AGD", zlota: "Złota rączka" };
  var DO = { woda: ["hydraulik"], kanal: ["hydraulik"], prad: ["elektryk"], cieplo: ["piece", "hydraulik"], drzwi: ["slusarz"], szyba: ["szklarz"], agd: ["agd"], wichura: ["dekarz"] };
  var LOGIN = /^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/, lista = [], ja = null, wpis = null, admin = false;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function tel(t) { return String(t).replace(/(\d{3})(?=\d)/g, "$1 "); }
  function rzuc(t) { throw new Error(t); }

  /* ---- wersja próbna ---- */
  var P = { k: {}, w: {}, u: null };
  var proba = {
    start: async function () {}, lista: async function () { return Object.values(P.w).filter(function (x) { return x.status === "ok" && x.aktywny; }); },
    zaloz: async function (l, h) { if (P.k[l]) rzuc("Ten login jest zajęty."); P.k[l] = h; P.u = l; }, wejdz: async function (l, h) { if (!P.k[l] || P.k[l] !== h) rzuc("Zły login lub hasło."); P.u = l; },
    wyjdz: async function () { P.u = null; }, kto: async function () { return P.u; }, moj: async function () { return P.w[P.u] || null; }, admin: async function () { return false; },
    zapisz: async function (d) { var s = P.w[P.u]; P.w[P.u] = Object.assign({ id: P.u, aktywny: s ? s.aktywny : true, zmieniono: Date.now(), status: "czeka" }, d); },
    aktywny: async function (v) { P.w[P.u].aktywny = v; }, usun: async function () { delete P.w[P.u]; delete P.k[P.u]; P.u = null; },
    alista: async function () { return Object.values(P.w); }, astatus: async function (x, s) { P.w[x.id].status = s; }, ausun: async function (x) { delete P.w[x.id]; }, ahaslo: async function (x) { return { login: x.id, haslo: "proba23456" }; }, zglos: async function (t) { Object.values(P.w).forEach(function (x) { if (x.telefon === t) x.zgloszono = 1; }); }, asprawdzone: async function (x) { P.w[x.id].zgloszono = null; }, haslo: async function (h) { P.k[P.u] = h; }
  };
  /* ---- Supabase ---- */
  var sb, WID = null;
  /* „nie jestem robotem” (Cloudflare Turnstile), jak w Last Minute; pusty klucz = wyłączone */
  async function robot() {
    if (!C.turnstile) return undefined;
    if (!window.turnstile) await new Promise(function (ok, zle) { window.awCap = ok; var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=awCap"; s.onerror = function () { zle(new Error("Nie udało się wczytać zabezpieczenia. Sprawdź internet.")); }; document.head.append(s); });
    return new Promise(function (ok, zle) {
      var h = $("robot"), koniec = function (e, t) { clearTimeout(z); h.replaceChildren(); if (WID !== null) { try { window.turnstile.remove(WID); } catch (x) {} WID = null; } if (e) zle(new Error("Nie udało się potwierdzić, że nie jesteś robotem. Spróbuj ponownie.")); else ok(t); }, z = setTimeout(function () { koniec(1); }, 90000);
      WID = window.turnstile.render(h, { sitekey: C.turnstile, language: "pl", appearance: "interaction-only", callback: function (t) { koniec(0, t); }, "error-callback": function () { koniec(1); return true; } });
    });
  }
  var baza = {
    start: async function () {
      await new Promise(function (ok, zle) { var s = document.createElement("script"); s.src = "supabase.js"; s.onload = ok; s.onerror = zle; document.head.append(s); });
      sb = window.supabase.createClient(C.url, C.key);
    },
    r: async function (n, a) { var r = await sb.rpc(n, a || {}); if (r.error) throw r.error; return r.data; },
    lista: function () { return baza.r("lista_fachowcow"); }, mail: function (l) { return l + "@" + C.loginDomain; },
    zaloz: async function (l, h) {
      /* najwyżej 3 nowe konta na godzinę z jednego telefonu */
      var g = []; try { g = JSON.parse(localStorage.getItem("awaria_konta") || "[]").filter(function (t) { return Date.now() - t < 36e5; }); } catch (e) {}
      if (g.length >= 3) rzuc("Za dużo nowych kont z tego telefonu. Spróbuj za godzinę.");
      var r = await sb.auth.signUp({ email: baza.mail(l), password: h, options: { captchaToken: await robot() } }); if (r.error) rzuc(/registered|exists/i.test(r.error.message) ? "Ten login jest zajęty." : r.error.message); if (!r.data.session) rzuc("Ten login jest zajęty."); g.push(Date.now()); try { localStorage.setItem("awaria_konta", JSON.stringify(g)); } catch (e) {} },
    wejdz: async function (l, h) { var r = await sb.auth.signInWithPassword({ email: baza.mail(l), password: h, options: { captchaToken: await robot() } }); if (r.error) rzuc(/invalid/i.test(r.error.message) ? "Zły login lub hasło." : r.error.message); },
    wyjdz: function () { return sb.auth.signOut(); }, kto: async function () { var r = await sb.auth.getSession(), s = r.data.session; return s ? s.user.email.split("@")[0] : null; },
    moj: async function () { return ((await baza.r("moj_wpis")) || [])[0] || null; }, admin: function () { return baza.r("jestem_adminem"); },
    zapisz: function (d) { return baza.r("zapisz_wpis", { p_nazwa: d.nazwa, p_telefon: d.telefon, p_branze: d.branze, p_zasieg: d.zasieg, p_godziny: d.godziny, p_opis: d.opis, p_noc: d.noc, p_zgoda: true }); },
    aktywny: function (v) { return baza.r("ustaw_aktywny", { p: v }); }, usun: async function () { await baza.r("usun_konto"); await sb.auth.signOut({ scope: "local" }); },
    alista: function () { return baza.r("admin_lista"); }, astatus: function (x, s) { return baza.r("admin_status", { p_id: x.id, p_status: s, p_zmieniono: x.zmieniono }); }, ausun: function (x) { return baza.r("admin_usun", { p_id: x.id }); }, ahaslo: function (x) { return baza.r("admin_haslo", { p_id: x.id }); }, zglos: function (t) { return baza.r("zglos_numer", { p_telefon: t }); }, asprawdzone: function (x) { return baza.r("admin_sprawdzone", { p_id: x.id }); },
    haslo: async function (h) { var r = await sb.auth.updateUser({ password: h }); if (r.error) throw r.error; }
  };
  var Z = PROBA ? proba : baza;

  /* ---- lista ---- */
  /* czy według podanych godzin teraz odbiera; w święta tylko ci, którzy pracują też w święta */
  function swieto(d) {
    var r = d.getFullYear(), k = (d.getMonth() + 1) + "-" + d.getDate(); if (["1-1", "1-6", "5-1", "5-3", "8-15", "11-1", "11-11", "12-24", "12-25", "12-26"].indexOf(k) >= 0) return true;
    var a = r % 19, b = r / 100 | 0, c = r % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114, w = new Date(r, (n / 31 | 0) - 1, n % 31 + 1);
    return [0, 1, 60].some(function (x) { return new Date(r, w.getMonth(), w.getDate() + x).toDateString() === d.toDateString(); });
  }
  function odbiera(x, d) {
    if (x.godziny === DOBA) return true; var w = czytajGodziny(x.godziny, 1); if (!w) return null;
    var min = function (t) { var p = t.split(":"); return p[0] * 60 + +p[1]; }, t = d.getHours() * 60 + d.getMinutes(), n = (d.getDay() + 6) % 7, a = min(w.od), b = min(w.d), wcz = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1), wolno = function (q) { return x.noc || !swieto(q); };
    return a < b ? !!w.dni[n] && t >= a && t < b && wolno(d) : (!!w.dni[n] && t >= a && wolno(d)) || (!!w.dni[(n + 6) % 7] && t < b && wolno(wcz));
  }
  function poKolei(l) { var d = new Date(), o = function (x) { return odbiera(x, d) ? 0 : x.noc ? 1 : 2; }; return l.slice().sort(function (a, b) { return o(a) - o(b); }); }
  function kartaM(x) { /* dla mieszkańców */
    var o = odbiera(x, new Date()); return '<div class="kf">' + (o === null ? "" : '<p class="' + (o ? "teraz" : "c") + '">' + (o ? "Teraz odbiera" : "Teraz poza godzinami") + "</p>") + karta(x) + '<button class="link zgl" type="button" data-zgl="' + esc(x.telefon) + '">Zgłoś zły numer</button></div>';
  }
  document.addEventListener("click", async function (e) {
    var b = e.target.closest && e.target.closest("[data-zgl]"); if (!b || b.disabled) return;
    if (!b.dataset.pewne) { b.dataset.pewne = 1; b.textContent = "Numer nie działa albo to inna osoba? Dotknij jeszcze raz"; setTimeout(function () { if (!b.disabled) { delete b.dataset.pewne; b.textContent = "Zgłoś zły numer"; } }, 6000); return; }
    b.disabled = true; try { await Z.zglos(b.dataset.zgl); b.textContent = "Dziękujemy. Sprawdzimy ten numer."; } catch (x) { b.disabled = false; b.textContent = "Nie udało się wysłać. Spróbuj ponownie."; }
  });
  function karta(x) {
    return '<div class="tel"><a href="tel:' + esc(x.telefon) + '"><span><b>' + esc(x.nazwa) + "</b><small>" + x.branze.map(function (b) { return esc(B[b] || b); }).join(", ") + (x.zasieg ? " · " + esc(x.zasieg) : "") + "</small>" +
      (x.godziny ? "<small>" + esc(x.godziny) + "</small>" : "") + (x.noc && x.godziny !== DOBA ? '<small class="noc">Także w nocy i w święta</small>' : "") + (x.opis ? "<small>" + esc(x.opis) + "</small>" : "") + "</span><strong>" + esc(tel(x.telefon)) + "</strong></a></div>";
  }
  var branza = "";
  function rysujListe() {
    var sa = Object.keys(B).filter(function (b) { return lista.some(function (x) { return x.branze.indexOf(b) >= 0; }); }); if (sa.indexOf(branza) < 0) branza = "";
    $("f-filtr").innerHTML = sa.length > 1 ? [""].concat(sa).map(function (b) { return '<button type="button" data-b="' + b + '" aria-pressed="' + (b === branza) + '">' + (b ? B[b] : "Wszyscy") + "</button>"; }).join("") : "";
    $("f-lista").innerHTML = lista.length ? poKolei(lista.filter(function (x) { return !branza || x.branze.indexOf(branza) >= 0; })).map(kartaM).join("") : '<div class="karta"><h3>Lista dopiero powstaje</h3><p>Fachowcy wpisują się sami, a my sprawdzamy każdy numer, zanim go pokażemy.</p></div>';
  }
  $("f-filtr").onclick = function (e) { var b = e.target.closest("[data-b]"); if (!b) return; branza = b.dataset.b; rysujListe(); $("f-filtr").querySelector('[aria-pressed="true"]').focus(); };
  addEventListener("hashchange", function () { if (location.hash === "#fachowcy") rysujListe(); });
  window.FACHOWCY = function (k) { /* przy konkretnej awarii */
    var b = DO[k]; if (!b) return "";
    var l = lista.filter(function (x) { return x.branze.some(function (y) { return b.indexOf(y) >= 0; }); });
    return l.length ? "<h3>Fachowcy z okolicy</h3>" + poKolei(l).map(kartaM).join("") : '<div class="karta"><p>Znasz dobrego fachowca? <a href="#fachowcy"><b>Zaproś go do aplikacji</b></a>. Pomoże następnej osobie.</p></div>';
  };
  async function odswiez() { try { lista = (await Z.lista()) || []; } catch (e) { lista = []; } rysujListe(); dispatchEvent(new Event("fachowcy")); }

  /* ---- zaproszenie ---- */
  $("zapros").onclick = async function () {
    var t = "Dzień dobry! W Radomsku powstaje darmowa aplikacja „Mam awarię!”. Mieszkańcy znajdą w niej fachowców na nagłe awarie. Wpis jest bezpłatny: zakładka Fachowcy, przycisk „Załóż konto”." + (PROBA ? "" : " " + C.adres + "#fachowcy"), i = $("zaprosInfo");
    if (!PROBA && navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(t); i.textContent = "Skopiowane. Wklej w SMS-ie albo w Messengerze." + (PROBA ? " Adres aplikacji pojawi się po jej uruchomieniu." : ""); } catch (e) { i.textContent = t; }
  };

  /* ---- konto ---- */
  function pole(id, l, o, a) { return '<label for="' + id + '">' + l + (o ? "<span>" + o + "</span>" : "") + '<input id="' + id + '" ' + (a || "") + "></label>"; }
  function blad(t) { var e = $("k-info"); if (e) e.textContent = t || ""; }
  function akcja(el, f) { if (!el) return; var z = el.tagName === "FORM" ? "onsubmit" : "onclick", zajete; el[z] = async function (ev) { ev.preventDefault(); if (zajete) return; zajete = 1; blad(""); try { await f(); } catch (e) { blad(/fetch|network/i.test(e.message) ? "Brak internetu. Spróbuj ponownie." : e.message); } zajete = 0; }; }
  var INFO = PROBA ? '<p class="pilne">Wersja próbna: nic się nie zapisuje. Nie wpisuj prawdziwego hasła.</p>' : "";
  async function stan() { ja = await Z.kto(); wpis = ja ? await Z.moj() : null; admin = ja ? await Z.admin() : false; }

  function wejscie(nowe) {
    $("konto").innerHTML = '<a class="wroc" href="#fachowcy">‹ Fachowcy</a><h2>' + (nowe ? "Załóż konto fachowca" : "Zaloguj się") + "</h2>" + INFO + '<form id="k-f">' +
      pole("k-login", "Login", nowe ? "3–30 znaków: małe litery bez ogonków, cyfry, kropka, myślnik" : "", 'autocomplete="username" autocapitalize="none" spellcheck="false" required') + pole("k-haslo", "Hasło", nowe ? "Co najmniej 8 znaków" : "", 'type="password" required autocomplete="' + (nowe ? "new-password" : "current-password") + '"') +
      (nowe ? pole("k-haslo2", "Powtórz hasło", "", 'type="password" required autocomplete="new-password"') : "") + '<button class="btn">' + (nowe ? "Załóż konto" : "Zaloguj się") + '</button></form><p class="zap" id="k-info" role="status"></p><button class="link" id="k-zm" type="button">' + (nowe ? "Mam już konto. Zaloguj się" : "Nie mam konta. Załóż") + "</button>" +
      '<p class="c">' + (nowe ? "Nie podajesz e-maila. Zapisz sobie login i hasło." : "Nie pamiętasz hasła? Napisz: " + esc(C.kontakt) + ". Zadzwonimy pod numer z Twojego wpisu.") + "</p>";
    $("k-zm").onclick = function () { wejscie(!nowe); };
    akcja($("k-f"), async function () {
      var l = $("k-login").value.trim().toLowerCase(), h = $("k-haslo").value;
      if (!LOGIN.test(l)) rzuc("Login: 3–30 znaków, małe litery bez ogonków, cyfry, kropka lub myślnik.");
      if (nowe && h.length < 8) rzuc("Hasło musi mieć co najmniej 8 znaków."); if (nowe && h !== $("k-haslo2").value) rzuc("Hasła nie są takie same.");
      await (nowe ? Z.zaloz(l, h) : Z.wejdz(l, h)); await stan(); konto();
    });
  }
  /* ---- dni i godziny: w bazie jeden czytelny tekst, np. „pon.–pt. 8:00–18:00” ---- */
  var DNI = ["pon.", "wt.", "śr.", "czw.", "pt.", "sob.", "niedz."], DOBA = "Całą dobę, 7 dni w tygodniu";
  function tekstGodzin(dni, od, d) {
    var g = [], i, j; for (i = 0; i < 7; i++) if (dni[i]) { j = i; while (j < 6 && dni[j + 1]) j++; g.push(j - i > 1 ? DNI[i] + "–" + DNI[j] : j > i ? DNI[i] + ", " + DNI[j] : DNI[i]); i = j; }
    return (dni.every(Boolean) ? "codziennie" : g.join(", ")) + " " + od + "–" + d;
  }
  function czytajGodziny(t, scisle) { /* scisle: null, gdy tekst jest dowolny */
    var w = { doba: t === DOBA, dni: [1, 1, 1, 1, 1, 0, 0], od: "8:00", d: "18:00" }, m = /^(.*) (\d{1,2}:\d\d)–(\d{1,2}:\d\d)$/.exec(t || ""); if (!m) return scisle ? null : w;
    var d = [0, 0, 0, 0, 0, 0, 0], ok = 1;
    if (m[1] === "codziennie") d = [1, 1, 1, 1, 1, 1, 1]; else m[1].split(", ").forEach(function (x) { var p = x.split("–").map(function (y) { return DNI.indexOf(y); }), a = p[0], b = p.length > 1 ? p[1] : a; if (a < 0 || b < a) ok = 0; else for (; a <= b; a++) d[a] = 1; });
    return ok ? { doba: false, dni: d, od: m[2], d: m[3] } : scisle ? null : w;
  }
  function poleGodzin(t) {
    var w = czytajGodziny(t), op = function (x, od) { var s = ""; for (var i = od ? 0 : 1; i < (od ? 48 : 49); i++) { var h = (i >> 1) + ":" + (i % 2 ? "30" : "00"); s += "<option" + (h === x ? " selected" : "") + ">" + h + "</option>"; } return s; };
    return '<fieldset id="k-gg"><legend>Kiedy odbierasz telefon?</legend><div class="wyb"><label for="k-doba"><input type="checkbox" id="k-doba"' + (w.doba ? " checked" : "") + '><i>Całą dobę, 7 dni (24/7)</i></label></div><div id="k-dg"><p class="c">Albo zaznacz dni i godziny:</p><div class="wyb" id="k-dni">' +
      DNI.map(function (n, i) { return '<label for="d-' + i + '"><input type="checkbox" id="d-' + i + '"' + (w.dni[i] ? " checked" : "") + "><i>" + n + "</i></label>"; }).join("") + '</div><div class="dwa"><label for="k-od">Od<select id="k-od">' + op(w.od, 1) + '</select></label><label for="k-do">Do<select id="k-do">' + op(w.d, 0) + '</select></label></div></div><p class="c" id="k-gt" aria-live="polite"></p></fieldset>';
  }
  function godzinyZPol() {
    if ($("k-doba").checked) return DOBA; var d = DNI.map(function (n, i) { return $("d-" + i).checked; });
    if (!d.some(Boolean)) rzuc("Zaznacz przynajmniej jeden dzień albo całą dobę."); if ($("k-od").value === $("k-do").value) rzuc("Godziny „od” i „do” są takie same."); return tekstGodzin(d, $("k-od").value, $("k-do").value);
  }
  function pokazGodziny() { var b = $("k-doba").checked; $("k-dg").hidden = b; $("k-nocl").hidden = b; try { $("k-gt").textContent = "Mieszkańcy zobaczą: " + godzinyZPol(); } catch (e) { $("k-gt").textContent = e.message; } }
  function formularz() {
    var w = wpis || { branze: [] };
    $("konto").innerHTML = '<a class="wroc" href="#fachowcy">‹ Fachowcy</a><h2>' + (wpis ? "Zmień wpis" : "Twój wpis") + "</h2>" + INFO + '<form id="k-f">' +
      pole("k-nazwa", "Imię lub nazwa firmy", "", 'data-mik maxlength="60" required') + pole("k-tel", "Telefon", "Zobaczą go mieszkańcy", 'data-mik type="tel" required') +
      '<fieldset><legend>Czym się zajmujesz?</legend><div class="wyb" id="k-br">' + Object.keys(B).map(function (b) { return '<label for="b-' + b + '"><input type="checkbox" id="b-' + b + '" value="' + b + '"' + (w.branze.indexOf(b) >= 0 ? " checked" : "") + "><i>" + B[b] + "</i></label>"; }).join("") + "</div></fieldset>" +
      pole("k-zasieg", "Gdzie dojeżdżasz?", "", 'data-mik maxlength="80" placeholder="np. Radomsko i 20 km"') + poleGodzin(w.godziny) + pole("k-opis", "Kilka słów o Tobie", "Nieobowiązkowe", 'data-mik maxlength="200"') +
      '<label class="zgoda" id="k-nocl" for="k-noc"><input type="checkbox" id="k-noc"' + (w.noc ? " checked" : "") + '><b>Przyjeżdżam także w nocy i w święta</b></label><label class="zgoda" for="k-zgoda"><input type="checkbox" id="k-zgoda"' + (wpis ? " checked" : "") + "><b>Zgadzam się, żeby te dane były widoczne dla wszystkich w aplikacji. Wpis mogę usunąć w każdej chwili.</b></label>" +
      '<button class="btn">' + (wpis ? "Zapisz zmiany" : "Wyślij do sprawdzenia") + '</button></form><p class="zap" id="k-info" role="status"></p>' + (wpis ? '<button class="link" id="k-an" type="button">Anuluj</button>' : '<button class="link" id="k-wy" type="button">Wyloguj</button>');
    [["k-nazwa", "nazwa"], ["k-tel", "telefon"], ["k-zasieg", "zasieg"], ["k-opis", "opis"]].forEach(function (x) { $(x[0]).value = w[x[1]] || ""; });
    if (window.MIK) window.MIK($("k-f")); $("k-gg").onchange = pokazGodziny; pokazGodziny();
    if ($("k-an")) $("k-an").onclick = konto; akcja($("k-wy"), wyjdz);
    akcja($("k-f"), async function () {
      var t = $("k-tel").value.replace(/\D/g, "").replace(/^48(?=\d{9}$)/, ""), b = Array.from(document.querySelectorAll("#k-br input:checked")).map(function (e) { return e.value; }), v = function (i) { return $(i).value.trim(); };
      if (v("k-nazwa").length < 3) rzuc("Podaj imię lub nazwę firmy."); if (!/^[1-9]\d{8}$/.test(t)) rzuc("Podaj telefon: 9 cyfr."); if (!b.length || b.length > 5) rzuc("Zaznacz od 1 do 5 branż."); if (!$("k-zgoda").checked) rzuc("Zaznacz zgodę na pokazanie danych.");
      await Z.zapisz({ nazwa: v("k-nazwa"), telefon: t, branze: b, zasieg: v("k-zasieg"), godziny: godzinyZPol(), opis: v("k-opis"), noc: $("k-noc").checked || $("k-doba").checked }); await stan(); await odswiez(); konto(); scrollTo(0, 0);
    });
  }
  async function wyjdz() { await Z.wyjdz(); await stan(); wejscie(false); }
  var ST = { czeka: "Czeka na sprawdzenie. Zadzwonimy pod podany numer.", ok: "Zatwierdzony.", odrzucony: "Nie został przyjęty. Popraw dane albo napisz: " + C.kontakt };
  function konto() {
    if (!ja) return wejscie(true); if (admin) return panel(); if (!wpis) return formularz();
    $("konto").innerHTML = '<a class="wroc" href="#fachowcy">‹ Fachowcy</a><h2>Twój wpis</h2>' + INFO + '<p class="pilne">' + ST[wpis.status].replace(/[<>&]/g, "") + "</p>" + karta(wpis) +
      '<fieldset><legend>Czy teraz odbierasz telefony?</legend><div class="dwa"><button class="btn' + (wpis.aktywny ? "" : " dr") + '" id="k-tak" type="button" aria-pressed="' + !!wpis.aktywny + '">Dostępny</button><button class="btn' + (wpis.aktywny ? " dr" : "") + '" id="k-nie" type="button" aria-pressed="' + !wpis.aktywny + '">Niedostępny</button></div><p class="c">' + (wpis.aktywny ? "Na urlopie wybierz „Niedostępny”. Twój wpis zniknie z listy, dopóki tego nie zmienisz." : "Mieszkańcy Cię teraz nie widzą. Wybierz „Dostępny”, żeby wrócić na listę.") + '</p></fieldset><button class="btn dr" id="k-ed" type="button">Zmień wpis</button><p class="zap" id="k-info" role="status"></p>' +
      (PROBA && wpis.status === "czeka" ? '<button class="btn dr" id="k-pa" type="button">Podgląd: zobacz panel administratora</button>' : "") +
      '<details><summary>Zmień hasło</summary><form id="k-hf">' + pole("k-nowe", "Nowe hasło", "Co najmniej 8 znaków", 'type="password" autocomplete="new-password" required') + '<button class="btn dr">Zapisz hasło</button></form></details><details><summary>Usuń konto</summary><p>Wpis i konto znikną od razu. Tego nie można cofnąć.</p><button class="btn" id="k-us" type="button">Usuń na zawsze</button></details><button class="link" id="k-wy" type="button">Wyloguj</button>';
    [["k-tak", true], ["k-nie", false]].forEach(function (x) { akcja($(x[0]), async function () { if (wpis.aktywny === x[1]) return; await Z.aktywny(x[1]); await stan(); await odswiez(); konto(); $(x[0]).focus(); }); }); $("k-ed").onclick = formularz; if ($("k-pa")) $("k-pa").onclick = panel;
    zmianaHasla();
    akcja($("k-us"), async function () { await Z.usun(); await stan(); await odswiez(); location.hash = "fachowcy"; }); akcja($("k-wy"), wyjdz);
  }
  /* ---- powiadomienia administratora ---- */
  function baj(k) { var s = atob(k.replace(/-/g, "+").replace(/_/g, "/")), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  async function dzwonek() {
    var e = $("k-dz"); if (!e || PROBA) return;
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      e.innerHTML = "<h3>Powiadomienia</h3><p>" + (ios ? "Na iPhonie: dotknij Udostępnij, potem „Do ekranu początkowego”. Otwórz aplikację z nowej ikony i zaloguj się." : "Ta przeglądarka nie obsługuje powiadomień. Otwórz aplikację w Chrome.") + "</p>"; return;
    }
    var rej = await navigator.serviceWorker.ready, sub = await rej.pushManager.getSubscription(), jest = !!sub;
    e.innerHTML = "<h3>Powiadomienia</h3><p>" + (jest ? "Włączone na tym urządzeniu. Damy znać o nowym wpisie i o zgłoszeniu złego numeru." : "Damy znać na tym urządzeniu, gdy wpisze się nowy fachowiec albo ktoś zgłosi zły numer.") + '</p><button class="btn' + (jest ? " dr" : "") + '" id="k-dzb" type="button">' + (jest ? "Wyłącz powiadomienia" : "Włącz powiadomienia") + '</button><p class="zap" id="k-dzi" role="status"></p>';
    $("k-dzb").onclick = async function () {
      var b = this, info = function (t) { $("k-dzi").textContent = t; }; b.disabled = true;
      try {
        if (jest) { await baza.r("push_usun", { p_endpoint: sub.endpoint }); await sub.unsubscribe(); await dzwonek(); info("Wyłączone."); return; }
        if (await Notification.requestPermission() !== "granted") rzuc("Powiadomienia są zablokowane. Dotknij kłódki przy adresie strony i zezwól na powiadomienia.");
        var k = await baza.r("push_klucz"); if (!k) rzuc("Powiadomienia nie są jeszcze gotowe. Spróbuj później.");
        if (sub) await sub.unsubscribe();
        sub = await rej.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: baj(k) });
        try { await baza.r("push_zapisz", { p_endpoint: sub.endpoint }); } catch (x) { await sub.unsubscribe(); throw x; }
        await dzwonek(); info("Włączone. Za chwilę przyjdzie próbne powiadomienie.");
      } catch (x) { b.disabled = false; info(x.message); }
    };
  }
  function zmianaHasla() { akcja($("k-hf"), async function () { if ($("k-nowe").value.length < 8) rzuc("Hasło musi mieć co najmniej 8 znaków."); await Z.haslo($("k-nowe").value); $("k-nowe").value = ""; blad("Hasło zmienione."); }); }
  async function panel() {
    var l = []; try { l = (await Z.alista()) || []; } catch (e) {}
    $("konto").innerHTML = '<a class="wroc" href="#fachowcy">‹ Fachowcy</a><h2>Panel administratora</h2>' + INFO + "<p>Zadzwoń pod numer i sprawdź, czy to ta osoba. Dopiero potem zatwierdź.</p>" + '<p class="zap" id="k-info" role="status"></p>' +
      (PROBA ? "" : '<div class="karta" id="k-dz"></div>') + (l.length ? l.map(function (x, i) { return '<div class="karta"><p><b>' + { czeka: "Czeka na sprawdzenie", ok: "Widoczny", odrzucony: "Odrzucony" }[x.status] + (x.aktywny === false ? " · Niedostępny" : "") + "</b></p>" + (x.zgloszono ? '<p class="pilne">Mieszkaniec zgłosił zły numer. Zadzwoń i sprawdź.</p><button class="btn dr" data-z="' + i + '" type="button">Numer jest dobry</button>' : "") + karta(x) + '<div class="dwa">' + (x.status !== "ok" ? '<button class="btn" data-i="' + i + '" data-s="ok" type="button">Zatwierdź</button>' : "") + (x.status !== "odrzucony" ? '<button class="btn dr" data-i="' + i + '" data-s="odrzucony" type="button">' + (x.status === "ok" ? "Ukryj" : "Odrzuć") + "</button>" : "") + '</div><button class="btn dr us0" data-u="' + i + '" type="button">Usuń fachowca</button><button class="link" data-h="' + i + '" type="button">Zapomniał hasła? Nadaj nowe</button><p class="haslo" id="h-' + i + '" role="status"></p></div>'; }).join("") : "<p>Brak zgłoszeń.</p>") +
      (PROBA ? '<button class="link" id="k-wr" type="button">Wróć do konta fachowca</button>' : '<details><summary>Zmień moje hasło</summary><form id="k-hf">' + pole("k-nowe", "Nowe hasło", "Co najmniej 8 znaków", 'type="password" autocomplete="new-password" required') + '<button class="btn dr">Zapisz hasło</button></form></details><button class="link" id="k-wy" type="button">Wyloguj</button>');
    $("konto").querySelectorAll("[data-s]").forEach(function (b) { akcja(b, async function () { await Z.astatus(l[b.dataset.i], b.dataset.s); await odswiez(); await panel(); blad(b.dataset.s === "ok" ? "Zatwierdzone. Fachowiec jest już na liście." : "Zapisane."); }); });
    $("konto").querySelectorAll("[data-u]").forEach(function (b) { akcja(b, async function () {
      if (!b.dataset.pewne) { b.dataset.pewne = 1; b.className = "btn us"; b.textContent = "Na pewno? Dotknij jeszcze raz"; setTimeout(function () { delete b.dataset.pewne; b.className = "btn dr us0"; b.textContent = "Usuń fachowca"; }, 5000); return; }
      await Z.ausun(l[b.dataset.u]); await odswiez(); await panel(); blad("Usunięte. Tego fachowca nie ma już na liście.");
    }); });
    $("konto").querySelectorAll("[data-z]").forEach(function (b) { akcja(b, async function () { await Z.asprawdzone(l[b.dataset.z]); await panel(); blad("Zgłoszenie zamknięte."); }); });
    $("konto").querySelectorAll("[data-h]").forEach(function (b) { akcja(b, async function () {
      if (!b.dataset.pewne) { b.dataset.pewne = 1; b.textContent = "Stare hasło przestanie działać. Dotknij jeszcze raz"; setTimeout(function () { delete b.dataset.pewne; b.textContent = "Zapomniał hasła? Nadaj nowe"; }, 6000); return; }
      var i = b.dataset.h, r = await Z.ahaslo(l[i]); $("h-" + i).innerHTML = "Zadzwoń pod numer z wpisu i podaj:<br>login: <b>" + esc(r.login) + "</b><br>hasło: <b>" + esc(r.haslo) + "</b><br>Po zalogowaniu niech ustawi własne. Tego hasła nie zobaczysz drugi raz.";
    }); });
    zmianaHasla();
    dzwonek().catch(function () {});
    if ($("k-wr")) $("k-wr").onclick = async function () { await stan(); konto(); }; akcja($("k-wy"), wyjdz);
  }
  document.querySelectorAll('a[href="#konto"]').forEach(function (a) { a.addEventListener("click", function () { if (ja) konto(); else wejscie(!a.dataset.log); }); });
  rysujListe(); wejscie(true);
  (async function () { try { await Z.start(); await stan(); if (ja) konto(); await odswiez(); } catch (e) {} })();
})();
