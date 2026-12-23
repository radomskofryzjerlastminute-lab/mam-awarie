# Mam awarię!
Domowe awarie w Radomsku: co zrobić najpierw i do kogo zadzwonić. Etap 1: instrukcje i numery (bez zbierania danych). Etap 2: konta fachowców zatwierdzane przez administratora.
„Mój dom” zapisuje się tylko w telefonie (localStorage `awaria_dom`).
Numery sprawdzone 23.12.2026: pgk-radomsko.pl (usuwanie awarii), rsm-radomsko.pl, dwunastka.radomsko.pl. Zalecenia przy gazie: gov.pl, Państwowa Straż Pożarna.
Numery gmin (`GMINY` w dane.js), 23.12.2026: Kamieńsk, Gidle, Gomunice, Kobiele Wielkie, Przedbórz, Wielgomłyny – strony urzędowe. Gmina Radomsko, Kodrąb, Lgota Wielka, Żytno – czekają na potwierdzenie telefonem (w aplikacji z dopiskiem „Numer niepotwierdzony”). Bez numeru: Dobryszyce, Ładzice, Masłowice (tylko stary spis).
Zabezpieczenia: `turnstile` w config.js, sekret w Supabase (Authentication → Attack Protection), limit 3 kont na godzinę z telefonu.
Powiadomienia administratora: `powiadomienia.sql` + funkcja Supabase `powiadom` (kod w powiadom.ts, Verify JWT wyłączone). Klucze są tylko w bazie. Włącza się je w panelu, osobno na każdym urządzeniu.
Usuwanie fachowca przez administratora: `usuwanie.sql` (funkcja admin_usun).
Nowe hasło od administratora i zgłaszanie numeru: `zmiany-2.sql`.
