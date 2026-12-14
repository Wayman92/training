/* =====================================================================
   Triathlon-Plan Xanten 2027 — Daten + Logik
   Lesbare Quelle. index.html wird per build.py daraus erzeugt.
   ===================================================================== */

const START = new Date(2026, 11, 7); // Mo 07.12.2026 = Woche 1
const FREE_FROM = 26; // ab Mo 31.05.2027: keine Bürotage, So frei, bis 2,5 h/Tag
const RACES = {
  hm: { name: "Halbmarathon Duisburg", date: "So 02.05.2027", short: "HM" },
  sp: { name: "Sprint Bocholt (Aasee)", date: "So 13.06.2027 – Datum vorläufig", short: "S" },
  ol: { name: "Nibelungen-Triathlon Xanten", date: "So 05.09.2027", short: "O" },
};

const PHASES = {
  B: { name: "Basis", text: "Aerobe Grundlage auf allen drei Disziplinen, Rad-Einstieg auf dem XXPRO, Schwimmtechnik. Intensität kurz und kontrolliert, Umfang steigt langsam." },
  A: { name: "Aufbau · Halbmarathon", text: "Lauf-Schwerpunkt Richtung Duisburg, Rad wird strukturierter (Fr Qualität, Sa lang). Ab April erste Koppelläufe. Der HM ist Formtest, nicht Saisonhöhepunkt." },
  T: { name: "Tri-Aufbau · Sprint", text: "Umstieg auf Triathlon: Wettkampftempo auf dem Rad, Koppeln jede Woche, schnellere Laufintervalle. Bocholt ist die Generalprobe für Wechsel, Freiwasser und Renn-Pacing." },
  S: { name: "Spezifisch · Olympisch", text: "Alles auf Xanten: lange Rad-Blöcke im Wettkampftempo unter der Woche, 10-km-spezifische Läufe, 1500 m durchgehend schwimmen, zwei Renn-Simulationen, dann Taper." },
};

/* ---------------------------------------------------------------------
   Wochen 1–25 (Bürozeit): feste Tagesstruktur
     Mo 5' Rad + GK-A · Di frei · Mi Rad locker · Do Lauf-Qualität
     Fr Rad + GK-B · Sa Schwimmen + Rad lang (+ Koppel) · So Longrun
   typ: n normal · k Wiedereinstieg · e Entlastung · t Testwoche · r Regeneration
        tp Taper · hm/sp/ol Rennwoche
   mi: {m, cad?, act?}  do: {k:test|thr|hm|km|easy|act}  fr: {k:lo|ramp|thr|vo2|sst|rol|mob}
   sw: {k:css|tech|set|cont|race|easy, txt, m}  sa: {m, ins?, kop?, kopTxt?, act?}
   so: {m, ins?} | {race}

   Wochen 26–39 (ohne Büro): days = { Mo:[…], … } mit Einheiten
     runq (wie do) · lr Longrun · bikeE locker · bikeQ (wie fr, x = Zusatzminuten locker)
     bikeL (wie sa) · kop Koppellauf · swim (wie sw, kop = Schwimm-Rad-Koppel)
     gkA / gkB · race
   --------------------------------------------------------------------- */
const WEEKS = [
  // ---------- Phase Basis (W1–W12) ----------
  // W1 07.12. – krank, ausgefallen (Inhalt = leichte Woche)
  { ph: "B", typ: "k", mi: { m: 40 }, do: { k: "easy", m: 30 }, fr: { k: "lo" }, sw: { k: "easy", txt: "Technik 6×50 + 6×100 locker", m: 1200 }, sa: { m: 50 }, so: { m: 45 } },
  // W2 14.12. – Wiedereinstieg, ohne Intensität
  { ph: "B", typ: "k", mi: { m: 40 }, do: { k: "easy", m: 30 }, fr: { k: "lo" }, sw: { k: "easy", txt: "Technik 6×50 + 6×100 locker", m: 1200 }, sa: { m: 50 }, so: { m: 45 } },
  // W3 21.12. – Weihnachten, locker
  { ph: "B", typ: "k", mi: { m: 45 }, do: { k: "easy", m: 40, str: 1 }, fr: { k: "lo" }, sw: { k: "tech", txt: "6×100 Ausdauer, 20'' Pause", m: 1500 }, sa: { m: 60 }, so: { m: 55 } },
  // W4 28.12. – Testwoche (Do 31.12. Lauf, Fr 01.01. Ramp, Sa 02.01. CSS)
  { ph: "B", typ: "t", mi: { m: 45 }, do: { k: "test" }, fr: { k: "ramp" }, sw: { k: "css" }, sa: { m: 60 }, so: { m: 60 } },
  { ph: "B", typ: "n", mi: { m: 45 }, do: { k: "thr", r: 3, m: 8, p: 2 }, fr: { k: "lo" }, sw: { k: "tech", txt: "8×100 Ausdauer, 20'' Pause", m: 1700 }, sa: { m: 75 }, so: { m: 65 } },
  { ph: "B", typ: "n", mi: { m: 50 }, do: { k: "thr", r: 3, m: 10, p: 2 }, fr: { k: "lo" }, sw: { k: "tech", txt: "5×200 Ausdauer, 30'' Pause", m: 1800 }, sa: { m: 75, ins: { k: "tempo", r: 3, m: 8, p: 3 } }, so: { m: 70 } },
  { ph: "B", typ: "n", mi: { m: 50 }, do: { k: "thr", r: 3, m: 10, p: 2 }, fr: { k: "lo" }, sw: { k: "tech", txt: "10×100 Ausdauer, 15'' Pause", m: 1900 }, sa: { m: 80, ins: { k: "sst", r: 2, m: 12, p: 5 } }, so: { m: 75 } },
  { ph: "B", typ: "e", mi: { m: 40 }, do: { k: "thr", r: 2, m: 10, p: 3 }, fr: { k: "lo" }, sw: { k: "easy", txt: "Technik + 6×100 locker", m: 1300 }, sa: { m: 60 }, so: { m: 60 } },
  { ph: "B", typ: "n", mi: { m: 55 }, do: { k: "thr", r: 2, m: 15, p: 3 }, fr: { k: "lo" }, sw: { k: "tech", txt: "4×300 Ausdauer, 30'' Pause", m: 1900 }, sa: { m: 85, ins: { k: "sst", r: 2, m: 15, p: 5 } }, so: { m: 80 } },
  { ph: "B", typ: "n", mi: { m: 60 }, do: { k: "thr", r: 3, m: 12, p: 2 }, fr: { k: "lo" }, sw: { k: "tech", txt: "3×400 Ausdauer, 40'' Pause", m: 2000 }, sa: { m: 90, ins: { k: "sst", r: 3, m: 12, p: 4 } }, so: { m: 85 } },
  // ---------- Phase Aufbau · HM (W11–W21) ----------
  { ph: "A", typ: "n", mi: { m: 60, cad: 1 }, do: { k: "thr", r: 4, m: 8, p: 2 }, fr: { k: "thr", r: 3, m: 5, p: 2 }, sw: { k: "set", txt: "10×100 @ CSS, 20'' Pause", m: 2100 }, sa: { m: 100, ins: { k: "sst", r: 2, m: 20, p: 5 } }, so: { m: 95 } },
  { ph: "A", typ: "e", mi: { m: 40 }, do: { k: "thr", r: 2, m: 10, p: 3 }, fr: { k: "lo" }, sw: { k: "easy", txt: "Technik + 6×100 locker", m: 1300 }, sa: { m: 70 }, so: { m: 70 } },
  { ph: "A", typ: "t", mi: { m: 50 }, do: { k: "test" }, fr: { k: "ramp" }, sw: { k: "css" }, sa: { m: 90 }, so: { m: 90 } },
  { ph: "A", typ: "n", mi: { m: 60, cad: 1 }, do: { k: "hm", r: 2, m: 15, p: 3 }, fr: { k: "thr", r: 2, m: 8, p: 3 }, sw: { k: "set", txt: "6×200 @ CSS+3s, 30'' Pause", m: 2200 }, sa: { m: 120, ins: { k: "sst", r: 3, m: 15, p: 5 } }, so: { m: 100 } },
  { ph: "A", typ: "n", mi: { m: 60 }, do: { k: "thr", r: 2, m: 20, p: 3 }, fr: { k: "thr", r: 3, m: 6, p: 2 }, sw: { k: "set", txt: "3×500 @ CSS+5s, 45'' Pause", m: 2300 }, sa: { m: 120, ins: { k: "sst", r: 2, m: 20, p: 5 } }, so: { m: 105, ins: "letzte 20' im HM-Tempo" } },
  { ph: "A", typ: "e", mi: { m: 40 }, do: { k: "thr", r: 2, m: 10, p: 3 }, fr: { k: "lo" }, sw: { k: "easy", txt: "Technik + 6×100 locker", m: 1300 }, sa: { m: 75 }, so: { m: 70 } },
  { ph: "A", typ: "n", mi: { m: 60, cad: 1 }, do: { k: "hm", r: 1, m: 35, p: 0 }, fr: { k: "vo2", r: 4, m: 4, p: 2 }, sw: { k: "cont", txt: "1500 durchgehend (Zieldistanz!) + 4×50 schnell", m: 2200 }, sa: { m: 135, ins: { k: "sst", r: 2, m: 20, p: 5 }, kop: 10 }, so: { m: 110, ins: "2×15' HM-Tempo, 5' locker dazwischen" } },
  { ph: "A", typ: "n", mi: { m: 60 }, do: { k: "thr", r: 3, m: 12, p: 2 }, fr: { k: "thr", r: 2, m: 9, p: 3 }, sw: { k: "set", txt: "8×150 @ CSS, 20'' Pause + 4×50 Orientierungsschwimmen", m: 2300 }, sa: { m: 135, ins: { k: "tempo", r: 3, m: 15, p: 5 }, kop: 10 }, so: { m: 115 } },
  { ph: "A", typ: "n", mi: { m: 60, cad: 1 }, do: { k: "hm", r: 1, m: 40, p: 0 }, fr: { k: "thr", r: 3, m: 6, p: 2 }, sw: { k: "set", txt: "4×400 @ CSS+3s, 40'' Pause", m: 2400 }, sa: { m: 150, ins: { k: "sst", r: 3, m: 15, p: 5 }, kop: 15 }, so: { m: 120, ins: "letzte 30' im HM-Tempo" } },
  { ph: "A", typ: "n", mi: { m: 60 }, do: { k: "thr", r: 2, m: 20, p: 3 }, fr: { k: "vo2", r: 4, m: 4, p: 2 }, sw: { k: "cont", txt: "1500 durchgehend, zweite Hälfte schneller", m: 2200 }, sa: { m: 120, kop: 10 }, so: { m: 90, ins: "3×10' HM-Tempo, 3' locker dazwischen" } },
  { ph: "A", typ: "hm", mi: { m: 40, act: 1 }, do: { k: "act", txt: "15' einlaufen · 3×5' HM-Tempo, 2' Trabpause · 10' auslaufen", dur: 39 }, fr: { k: "mob" }, sw: { k: "easy", txt: "1000 locker + 4×50 zügig", m: 1200 }, sa: { m: 45, act: 1 }, so: { race: "hm" } },
  // ---------- Phase Tri-Aufbau · Sprint (W22–W27) ----------
  { ph: "T", typ: "r", mi: { m: 45 }, do: { k: "easy", m: 35 }, fr: { k: "lo" }, sw: { k: "easy", txt: "Technik + 8×100 locker", m: 1500 }, sa: { m: 90 }, so: { m: 50 } },
  { ph: "T", typ: "n", mi: { m: 60 }, do: { k: "km", r: 5, d: 1, z: "10k", p: 2 }, fr: { k: "thr", r: 3, m: 6, p: 2 }, sw: { k: "set", txt: "10×100 @ CSS−2s, 20'' Pause", m: 2200 }, sa: { m: 120, ins: { k: "rsp", r: 3, m: 10, p: 5 }, kop: 15 }, so: { m: 75 } },
  { ph: "T", typ: "n", mi: { m: 60 }, do: { k: "km", r: 6, d: 0.8, z: "5k", p: 2 }, fr: { k: "vo2", r: 4, m: 4, p: 2 }, sw: { k: "set", txt: "Start-Simulation: 4×(50 hart + 150 @ CSS), 30'' Pause", m: 2200 }, sa: { m: 135, ins: { k: "rsp", r: 2, m: 15, p: 5 }, kop: 20 }, so: { m: 80 } },
  { ph: "T", typ: "n", mi: { m: 60 }, do: { k: "km", r: 3, d: 2, z: "10k", p: 3 }, fr: { k: "thr", r: 2, m: 8, p: 3 }, sw: { k: "race", txt: "500 im Sprint-Renntempo + 6×100 @ CSS", m: 2000 }, sa: { m: 90, ins: { txt: "Sprint-Simulation: 20 km bzw. ~40' im Wettkampftempo", k: "rsp" }, kop: 20, kopTxt: "erste 2 km im 5k-Tempo, dann locker" }, so: { m: 75 } },
  // ===== ab hier ohne Büro: So frei, lange Einheiten unter der Woche, Sa reduziert =====
  // W26 31.05. – Taper Bocholt
  { ph: "T", typ: "tp", days: {
    Mo: [{ t: "runq", k: "km", r: 4, d: 1, z: "10k", p: 2 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "set", txt: "6×100 @ CSS + 4×50 schnell", m: 1800 }, { t: "bikeE", m: 45 }],
    Mi: [{ t: "bikeL", m: 80, ins: { k: "rsp", r: 2, m: 10, p: 5 } }, { t: "kop", m: 10 }],
    Do: [{ t: "bikeE", m: 45 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 50 }],
    Sa: [{ t: "bikeQ", k: "thr", r: 3, m: 5, p: 2 }],
  } },
  // W27 07.06. – Rennwoche Sprint (Fr frei)
  { ph: "T", typ: "sp", days: {
    Mo: [{ t: "runq", k: "act", txt: "15' einlaufen · 3×1 km im 5k-Tempo, 3' Trabpause · 10' auslaufen", dur: 47 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "easy", txt: "Freiwasser 20' mit Neo, wenn möglich – sonst 1000 locker + 4×50 Renntempo", m: 1000 }, { t: "bikeE", m: 40, act: 1 }],
    Mi: [{ t: "bikeL", m: 60, ins: { k: "rsp", r: 3, m: 5, p: 3 } }, { t: "kop", m: 10, txt: "erste 3' im 5k-Tempo, dann locker" }],
    Do: [{ t: "bikeQ", k: "mob" }],
    Sa: [{ t: "swim", k: "easy", txt: "15' locker, Freiwasser wenn möglich – Neo testen", m: 600 }, { t: "bikeL", m: 20, act: 1 }, { t: "kop", m: 10, txt: "aktivierend, 3×30'' zügig" }],
    So: [{ t: "race", k: "sp" }],
  } },
  // ---------- Phase Spezifisch · Olympisch (W28–W39) ----------
  // W28 14.06. – Regeneration
  { ph: "S", typ: "r", days: {
    Mo: [{ t: "bikeE", m: 45 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "easy", txt: "Technik + 8×100 locker", m: 1500 }, { t: "bikeE", m: 45 }],
    Mi: [{ t: "bikeL", m: 75 }],
    Do: [{ t: "bikeE", m: 30 }, { t: "gkB" }],
    Fr: [{ t: "runq", k: "easy", m: 40 }],
    Sa: [{ t: "bikeE", m: 45 }],
  } },
  // W29 21.06. – 2× Schwimmen
  { ph: "S", typ: "n", days: {
    Mo: [{ t: "runq", k: "km", r: 6, d: 1, z: "10k", p: 2 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "cont", txt: "1500 durchgehend @ CSS+3s + 4×50 schnell", m: 2200 }, { t: "bikeE", m: 60 }],
    Mi: [{ t: "bikeL", m: 135, ins: { k: "rol", r: 2, m: 20, p: 5 } }, { t: "kop", m: 15 }],
    Do: [{ t: "bikeE", m: 45 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 75 }],
    Sa: [{ t: "swim", kop: 1, k: "set", txt: "Freiwasser 30' mit Neo, wenn möglich – sonst 8×100 @ CSS, 20'' Pause", m: 1500 }, { t: "bikeQ", k: "thr", r: 2, m: 9, p: 3, x: 15 }],
  } },
  // W30 28.06.
  { ph: "S", typ: "n", days: {
    Mo: [{ t: "runq", k: "km", r: 3, d: 2, z: "10k", p: 3 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "set", txt: "3×500 @ CSS, 45'' Pause", m: 2200 }, { t: "bikeE", m: 60 }],
    Mi: [{ t: "bikeL", m: 130, ins: { k: "rol", r: 3, m: 15, p: 5 } }, { t: "kop", m: 20 }],
    Do: [{ t: "bikeE", m: 60 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 80 }],
    Sa: [{ t: "bikeQ", k: "vo2", r: 4, m: 4, p: 2, x: 26 }],
  } },
  // W31 05.07. – 2× Schwimmen
  { ph: "S", typ: "n", days: {
    Mo: [{ t: "runq", k: "km", r: 2, d: 3, z: "10k", p: 3 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "set", txt: "4×50 Orientierung + 5×300 @ CSS, 30'' Pause", m: 2300 }, { t: "bikeE", m: 75 }],
    Mi: [{ t: "bikeL", m: 125, ins: { k: "rol", r: 3, m: 20, p: 5 } }, { t: "kop", m: 25 }],
    Do: [{ t: "bikeE", m: 60 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 85 }],
    Sa: [{ t: "swim", kop: 1, k: "cont", txt: "Freiwasser 35' gleichmäßig mit Neo, wenn möglich – sonst 1500 durchgehend", m: 1500 }, { t: "bikeQ", k: "thr", r: 3, m: 6, p: 2, x: 20 }],
  } },
  // W32 12.07. – Entlastung + Tests (CSS Di, Ramp Do)
  { ph: "S", typ: "e", tests: 1, days: {
    Mo: [{ t: "runq", k: "easy", m: 40, str: 1 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "css" }, { t: "bikeE", m: 45 }],
    Mi: [{ t: "bikeL", m: 90 }, { t: "kop", m: 10 }],
    Do: [{ t: "bikeQ", k: "ramp" }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 60 }],
    Sa: [{ t: "bikeE", m: 60 }],
  } },
  // W33 19.07. – 2× Schwimmen
  { ph: "S", typ: "n", days: {
    Mo: [{ t: "runq", k: "km", r: 5, d: 1, z: "vo2", p: 3 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "cont", txt: "1500 durchgehend im Renntempo (CSS+2s) + 4×50", m: 2200 }, { t: "bikeE", m: 75 }],
    Mi: [{ t: "bikeL", m: 120, ins: { k: "rol", r: 2, m: 30, p: 5 } }, { t: "kop", m: 30 }],
    Do: [{ t: "bikeE", m: 75 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 85 }],
    Sa: [{ t: "swim", kop: 1, k: "race", txt: "Freiwasser 30' mit Neo, darin 3×5' im Renntempo – sonst 3×400 @ CSS", m: 1500 }, { t: "bikeQ", k: "vo2", r: 5, m: 3, p: 2, x: 25 }],
  } },
  // W34 26.07.
  { ph: "S", typ: "n", days: {
    Mo: [{ t: "runq", k: "km", r: 4, d: 1.5, z: "10k", p: 2 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "set", txt: "4×400 @ CSS, 40'' Pause", m: 2300 }, { t: "bikeE", m: 75 }],
    Mi: [{ t: "bikeL", m: 120, ins: { k: "rol", r: 2, m: 25, p: 5 } }, { t: "kop", m: 30, txt: "erste 15' im 10k-Tempo, Rest locker" }],
    Do: [{ t: "bikeE", m: 75 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 90 }],
    Sa: [{ t: "bikeQ", k: "rol", r: 2, m: 10, p: 2, x: 40 }],
  } },
  // W35 02.08. – Renn-Simulation 1 (Mi)
  { ph: "S", typ: "n", sim: 1, days: {
    Mo: [{ t: "runq", k: "km", r: 6, d: 1, z: "10k", p: 2 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "set", txt: "6×200 @ CSS, 30'' Pause", m: 1800 }, { t: "bikeE", m: 75 }],
    Mi: [{ t: "swim", kop: 1, k: "race", txt: "Renn-Simulation: 1500 durchgehend im Renntempo (Freiwasser mit Neo, wenn möglich)", m: 1700 }, { t: "bikeL", m: 65, ins: { txt: "Renn-Simulation: 50' am Stück im Wettkampftempo", k: "rol" } }, { t: "kop", m: 30, txt: "im 10k-Tempo – genau wie im Rennen" }],
    Do: [{ t: "bikeE", m: 45 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 80 }],
    Sa: [{ t: "bikeQ", k: "thr", r: 3, m: 6, p: 2, x: 30 }],
  } },
  // W36 09.08. – Entlastung
  { ph: "S", typ: "e", days: {
    Mo: [{ t: "runq", k: "thr", r: 2, m: 10, p: 3 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "easy", txt: "Technik + 8×100 locker", m: 1500 }, { t: "bikeE", m: 45 }],
    Mi: [{ t: "bikeL", m: 100 }, { t: "kop", m: 15 }],
    Do: [{ t: "bikeE", m: 30 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 65 }],
    Sa: [{ t: "bikeE", m: 60 }],
  } },
  // W37 16.08. – letzte Renn-Simulation (Mi)
  { ph: "S", typ: "n", sim: 1, days: {
    Mo: [{ t: "runq", k: "km", r: 4, d: 1.5, z: "10k", p: 2 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "set", txt: "8×100 @ CSS, 20'' Pause", m: 1800 }, { t: "bikeE", m: 60 }],
    Mi: [{ t: "swim", kop: 1, k: "race", txt: "1500 im Renntempo + 4×50 Startsprint (Freiwasser mit Neo, wenn möglich)", m: 1700 }, { t: "bikeL", m: 65, ins: { txt: "Letzte Renn-Simulation: 2×20' Wettkampftempo, 5' locker dazwischen", k: "rol" } }, { t: "kop", m: 30, txt: "im 10k-Tempo" }],
    Do: [{ t: "bikeE", m: 45 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 75 }],
    Sa: [{ t: "bikeQ", k: "rol", r: 2, m: 10, p: 2, x: 26 }],
  } },
  // W38 23.08. – Taper
  { ph: "S", typ: "tp", days: {
    Mo: [{ t: "runq", k: "km", r: 4, d: 1, z: "10k", p: 2 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "set", txt: "6×200 @ CSS, 30'' Pause", m: 1800 }, { t: "bikeE", m: 45 }],
    Mi: [{ t: "bikeL", m: 90, ins: { k: "rol", r: 2, m: 10, p: 5 } }, { t: "kop", m: 15 }],
    Do: [{ t: "bikeE", m: 30 }, { t: "gkB" }],
    Fr: [{ t: "lr", m: 55 }],
    Sa: [{ t: "bikeQ", k: "thr", r: 3, m: 4, p: 2 }],
  } },
  // W39 30.08. – Rennwoche Xanten (Fr frei)
  { ph: "S", typ: "ol", days: {
    Mo: [{ t: "runq", k: "act", txt: "15' einlaufen · 4×3' im 10k-Tempo, 2' Trabpause · 10' auslaufen", dur: 43 }, { t: "gkA" }],
    Di: [{ t: "swim", k: "easy", txt: "20' locker (Freiwasser mit Neo, wenn möglich) + 4×30'' Renntempo", m: 900 }, { t: "bikeE", m: 45 }],
    Mi: [{ t: "bikeL", m: 60, ins: { k: "rol", r: 3, m: 5, p: 3 } }, { t: "kop", m: 10 }],
    Do: [{ t: "bikeQ", k: "mob" }],
    Sa: [{ t: "swim", k: "easy", txt: "15' locker, Freiwasser wenn möglich", m: 600 }, { t: "bikeL", m: 15, act: 1 }, { t: "kop", m: 10, txt: "aktivierend, 3×30'' zügig – danach Material-Check" }],
    So: [{ t: "race", k: "ol" }],
  } },
];

const isFree = (w) => !!WEEKS[w - 1].days;
function raceOf(w) {
  const wk = WEEKS[w - 1];
  if (wk.days) { const r = (wk.days.So || []).find((s) => s.t === "race"); return r ? r.k : null; }
  return wk.so.race || null;
}

/* ---------------- Kraft ---------------- */
const POOLS = [
  { block: "Brust × Bein", a: ["LH-Bankdrücken", "KH-Bankdrücken"], b: ["Ausfallschritt", "KH-Squat"], leg: "b" },
  { block: "Hüfte × Bizeps", a: ["Kreuzheben", "Rumänisches Kreuzheben"], b: ["KH-Curls", "Hammer-Curls"], leg: "a" },
  { block: "Rücken × Trizeps", a: ["KH-Rudern vorgebeugt", "KH-Rudern einarmig"], b: ["French Press", "Überkopf-Trizepsdrücken"] },
  // Schulter: GK-A Drücken, GK-B Außenrotation. Bauch je Tag getrennt,
  // damit Seitstütz NIE mit Außenrotation zusammenfällt (Schulter).
  { block: "Schulter × Bauch", aA: "KH-Schulterdrücken sitzend", aB: "Außenrotation", bA: ["Seitstütz", "Beinheben liegend"], bB: ["Russian Twist", "KH-Crunch"] },
];
const RACE_TYPES = ["hm", "sp", "ol"];
const LIGHT_TYPES = ["e", "r", "tp", "k"];

function gkSets(w, day) {
  const wk = WEEKS[w - 1];
  if (day === "A") {
    if (RACE_TYPES.includes(wk.typ) || LIGHT_TYPES.includes(wk.typ) || w >= 33) return 2;
    return 3;
  }
  if (RACE_TYPES.includes(wk.typ)) return 0; // Rennwoche: GK-B entfällt
  if (wk.typ === "n" && wk.ph === "B") return 3;
  return 2;
}

function gkEx(w, day) {
  const rot = Math.floor((w - 1) / 3) % 2; // alle 3 Wochen Variante wechseln
  const pick = (arr, isA) => arr[(isA ? rot : 1 - rot) % 2];
  const isA = day === "A";
  const n = gkSets(w, day);
  const std = n + " Sätze";
  const out = [];
  POOLS.forEach((p) => {
    if (p.aA) {
      out.push({ ss: p.block, name: isA ? p.aA : p.aB, sets: std });
      const pool = isA ? p.bA : p.bB;
      out.push({ ss: null, name: pool[rot % pool.length], sets: std });
      return;
    }
    const legSets = !isA ? n + " Sätze, moderat – 2–3 Wdh. in Reserve" : std;
    out.push({ ss: p.block, name: pick(p.a, isA), sets: p.leg === "a" ? legSets : std });
    out.push({ ss: null, name: pick(p.b, isA), sets: p.leg === "b" ? legSets : std });
  });
  if (isA) return out.concat(ankleBlock(w));
  return out.concat(coreBlock(w));
}

function ankleBlock(w) {
  const wk = WEEKS[w - 1];
  if (RACE_TYPES.includes(wk.typ)) return [];
  if (LIGHT_TYPES.includes(wk.typ)) return [{ ss: "Sprunggelenk", name: "Wadenheben einbeinig, langsam", sets: "2 × 10 · 3 s hoch, 3 s runter" }];
  if (wk.ph === "B")
    return [
      { ss: "Sprunggelenk × Finisher", name: "Wadenheben einbeinig, langsam", sets: "3 × 10 · 3 s hoch, 3 s runter" },
      { ss: null, name: "Einbeiniger Balance-Stand", sets: "3 × 30 s je Seite, auf Kissen/Pad" },
      { ss: null, name: "Farmers Walk", sets: "3 × 40 m" },
    ];
  return [
    { ss: "Sprunggelenk × Finisher", name: "Einbeinsprung", sets: "3 × 6 je Seite, weich landen" },
    { ss: null, name: "Wadenheben einbeinig, langsam", sets: "2 × 10" },
    { ss: null, name: "Farmers Walk", sets: "3 × 40 m" },
  ];
}

function coreBlock(w) {
  const rot = Math.floor((w - 1) / 3) % 2;
  return rot
    ? [
        { ss: "Core × Stabilität", name: "Pallof Press (Anti-Rotation)", sets: "3 × 10 je Seite, langsam" },
        { ss: null, name: "Hollow Hold", sets: "3 × 20–30 s" },
      ]
    : [
        { ss: "Core × Stabilität", name: "Dead Bug", sets: "3 × 8 je Seite, kontrolliert" },
        { ss: null, name: "Bird Dog", sets: "3 × 8 je Seite, 2 s halten" },
      ];
}

/* ---------------- Zonen ---------------- */
function parsePace(s) {
  const m = /^\s*(\d{1,2})[:.,](\d{1,2})\s*$/.exec(s || "");
  if (!m) return null;
  const v = +m[1] + +m[2] / 60;
  return v > 0 ? v : null;
}
function fmtPace(v) {
  let mm = Math.floor(v), ss = Math.round((v - mm) * 60);
  if (ss === 60) { mm++; ss = 0; }
  return mm + ":" + String(ss).padStart(2, "0");
}
function fmtTime(min) {
  const h = Math.floor(min / 60), m = Math.round(min - h * 60);
  return h ? h + ":" + String(m).padStart(2, "0") + " h" : m + " min";
}

// Lauf: Faktoren auf die Schwellenpace (min/km)
const RUNF = { lockerLo: 1.15, lockerHi: 1.25, hm: 1.03, thr: 1.0, "10k": 0.98, "5k": 0.95, vo2: 0.93 };
// Rad: % FTP
const BIKE = {
  z2: [56, 75, "Grundlage (Z2)"],
  tempo: [76, 87, "Tempo"],
  sst: [88, 93, "Sweet Spot"],
  thr: [95, 105, "Schwelle"],
  vo2: [106, 120, "VO2max"],
  rsp: [90, 95, "Wettkampftempo Sprint"],
  rol: [85, 90, "Wettkampftempo Olympisch"],
};
// HF (Friel, % Schwellen-HF). Rad-HF liegt meist ~5 Schläge unter Lauf-HF.
const HFZ = [
  ["Z1 Regeneration", 0, 84],
  ["Z2 Grundlage", 85, 89],
  ["Z3 Tempo", 90, 94],
  ["Z4 Schwelle", 95, 99],
  ["Z5 VO2", 100, 106],
];

function makeZones(inp) {
  const thr = parsePace(inp.thr) || 5 + 40 / 60;
  const ftp = parseFloat(inp.ftp) || null;
  const css = parsePace(inp.css) || null;
  const lthr = parseFloat(inp.lthr) || null;
  const rp = (k) => fmtPace(thr * RUNF[k]);
  const bw = (k) => {
    const [lo, hi, name] = BIKE[k];
    return { name, pct: lo + "–" + hi + " % FTP", w: ftp ? Math.round((ftp * lo) / 100) + "–" + Math.round((ftp * hi) / 100) + " W" : null };
  };
  const sp = (d) => (css ? fmtPace(css + d / 60) + "/100 m" : "CSS" + (d >= 0 ? "+" : "−") + Math.abs(d) + "s");
  const hf = (lo, hi, off) => (lthr ? (Math.round((lthr * lo) / 100) - off) + "–" + (Math.round((lthr * hi) / 100) - off) : null);
  return {
    thr, ftp, css, lthr,
    run: {
      locker: fmtPace(thr * RUNF.lockerLo) + "–" + fmtPace(thr * RUNF.lockerHi),
      hm: rp("hm"), thr: rp("thr"), "10k": rp("10k"), "5k": rp("5k"), vo2: rp("vo2"),
      pace: (k) => thr * RUNF[k],
    },
    bike: bw,
    swim: { locker: sp(15) + " bis " + sp(20), aus: sp(5) + " bis " + sp(8), css: css ? fmtPace(css) + "/100 m" : "CSS", fast: sp(-4) },
    hf: (lo, hi, off) => hf(lo, hi, off || 0),
  };
}

/* ---------------- Einheiten bauen ---------------- */
const COL = { kraft: "#6b4fa8", lauf: "#c24e1e", schwimm: "#0e7490", rad: "#2f7a3a", rennen: "#13202a" };
const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function bikeTarget(Z, k) {
  const b = Z.bike(k);
  return b.w ? b.w + " (" + b.pct + ")" : b.pct;
}

function runQuality(d, Z) {
  const R = Z.run;
  if (d.k === "test")
    return {
      title: "Lauftest 30 Minuten", dur: 55,
      sub: "Schwelle neu bestimmen",
      steps: ["15' einlaufen, 3 Steigerungen", "30' gleichmäßig so schnell wie möglich (flach, allein)", "10' auslaufen"],
      note: "Ø-Pace der letzten 20 Minuten = neue Schwellenpace, Ø-HF der letzten 20 Minuten = Schwellen-HF. Beides oben eintragen – alle Lauf- und HF-Zonen rechnen sich daraus.",
    };
  if (d.k === "thr") {
    const dur = 10 + d.r * d.m + (d.r - 1) * d.p + 5;
    return { title: "Schwellenlauf " + d.r + " × " + d.m + "'", dur, sub: "@ " + R.thr + "/km", steps: ["10' einlaufen", d.r + " × " + d.m + "' @ " + R.thr + "/km, " + d.p + "' Trabpause", "5' auslaufen"], note: "Schwelle = „angenehm hart“: in ganzen Sätzen sprechen geht nicht mehr, kurze Wörter schon." };
  }
  if (d.k === "hm") {
    const dur = 10 + d.r * d.m + (d.r - 1) * d.p + 5;
    return { title: "HM-Tempo " + (d.r > 1 ? d.r + " × " : "") + d.m + "'", dur, sub: "@ " + R.hm + "/km", steps: ["10' einlaufen", (d.r > 1 ? d.r + " × " : "") + d.m + "' @ " + R.hm + "/km" + (d.p ? ", " + d.p + "' Trabpause" : ""), "5' auslaufen"], note: "Renn-spezifisch für Duisburg. Sub 2:00 braucht 5:41/km – das Tempo hier zeigt dir, wie realistisch das gerade ist." };
  }
  if (d.k === "km") {
    const pace = R.pace(d.z);
    const dur = Math.round(10 + d.r * d.d * pace + (d.r - 1) * d.p + 5);
    const zn = { "10k": "10k-Tempo", "5k": "5k-Tempo", vo2: "VO2-Tempo" }[d.z];
    const dist = d.d < 1 ? d.d * 1000 + " m" : String(d.d).replace(".", ",") + " km";
    return { title: d.r + " × " + dist + " " + zn, dur, sub: "@ " + fmtPace(pace) + "/km", steps: ["10' einlaufen, 3 Steigerungen", d.r + " × " + dist + " @ " + fmtPace(pace) + "/km, " + d.p + "' Trabpause", "5' auslaufen"], note: d.z === "10k" ? "Das ist dein Ziel-Tempo für den 10-km-Lauf in Xanten (frisch gelaufen). Nach dem Rad wirst du ~10–15 s/km langsamer sein – genau dafür sind die Koppelläufe da." : "Kurz und schnell – entwickelt Tempohärte." };
  }
  if (d.k === "easy") {
    return { title: "Lockerer Lauf " + d.m + "'", dur: d.m, sub: "@ " + R.locker + "/km", steps: [d.m + "' locker" + (d.str ? ", am Ende 6 × 20'' Steigerungen" : "")], note: "Bewusst ohne Intensität." };
  }
  return { title: "Aktivierung", dur: d.dur, sub: "Rennwoche", steps: [d.txt], note: "Kurz und knackig – Beine wach halten, nicht müde machen." };
}

function bikeQuality(f, Z, free) {
  if (f.k === "lo") return null; // nur 5' Rad zum Aufwärmen, steht bei GK-B
  if (f.k === "ramp") return { title: "Ramp-Test (FTP)", dur: 30, sub: "Rad-Zonen bestimmen", steps: ["10' locker einfahren", "FTP-/Ramp-Test in ROUVY: Widerstand steigt jede Minute, fahren bis nichts mehr geht", "5' ausfahren"], note: "FTP ≈ 75 % der besten 1-Minuten-Leistung (ROUVY rechnet das selbst aus). Wert oben eintragen. Danach GK-B in der kurzen Version." };
  if (f.k === "mob") return { title: "Rad locker 30' + Mobility", dur: 45, sub: "Rennwoche: GK-B entfällt", steps: ["30' locker @ " + bikeTarget(Z, "z2") + ", 3 × 30'' zügig", "15' Mobility: Hüftbeuger, Brustwirbelsäule, Waden"], note: "Kraft fällt in der Rennwoche bewusst aus – Frische schlägt Erhaltungsreiz." };
  const x = f.x || 0;
  const dur = 8 + f.r * f.m + (f.r - 1) * f.p + 4 + x;
  const steps = ["8' einfahren inkl. 3 × 30'' zügig", f.r + " × " + f.m + "' " + BIKE[f.k][2] + " @ " + bikeTarget(Z, f.k) + ", " + f.p + "' locker"];
  if (x) steps.push(x + "' locker @ " + bikeTarget(Z, "z2"));
  steps.push("4' ausfahren");
  return { title: "Rad " + f.r + " × " + f.m + "' " + BIKE[f.k][2], dur, sub: "@ " + bikeTarget(Z, f.k), steps, note: free ? "ERG-Modus nutzen. Kurz, hart, dann ist das Wochenende frei." : "ERG-Modus nutzen. Kurz und hart, danach GK-B in der kompakten Version." };
}

function easyBike(s, Z) {
  return {
    title: "Rad locker " + s.m + "'", dur: s.m, sub: "@ " + bikeTarget(Z, "z2"),
    steps: [s.m + "' locker" + (s.cad ? ", darin 5 × 1' hohe Trittfrequenz (100+ U/min)" : "") + (s.act ? ", darin 4 × 1' zügig" : "")],
    note: "Bewusst locker – Grundlage und Erholung zugleich.",
  };
}

function swimUnit(s, Z, only) {
  const S = Z.swim;
  const pace100 = (Z.css || 2 + 20 / 60) + 0.25;
  if (s.k === "css")
    return { title: "Schwimmen: CSS-Test", dur: 45, m: 1550, sub: "Schwimm-Zonen bestimmen", steps: ["300 ein (locker, Technik)", "4 × 50 steigernd", "400 m Test – gleichmäßig maximal (Zeit stoppen)", "200 sehr locker", "200 m Test – maximal (Zeit stoppen)", "200 aus"], note: "Die beiden Zeiten oben im CSS-Rechner eintragen. CSS ist dein Dauertempo – ungefähr das, was du über 1500 m halten kannst." };
  const tech = ["300 ein", "Technik 6 × 50: Abschlag/Catch-up · Seitlage 6 Kicks · Fingerspitzen ziehen"];
  // "CSS", "CSS+3s", "CSS−2s" → konkrete Pace, sobald CSS eingetragen ist
  const main = Z.css
    ? s.txt.replace(/CSS([+−-])(\d+)s/g, (_, sg, n) => fmtPace(Z.css + (sg === "+" ? 1 : -1) * n / 60) + "/100 m").replace(/\bCSS\b(?!-)/g, S.css)
    : s.txt;
  const name = { tech: "Technik + Ausdauer", set: "CSS-Set", cont: "Langstrecke", race: "Renntempo", easy: "Locker" }[s.k];
  const open = /Freiwasser/.test(s.txt);
  const steps = s.k === "easy" || open ? [main] : tech.concat([main + (s.k === "tech" ? " @ " + S.aus : ""), "200 aus"]);
  const notes = {
    tech: (only ? "Einzige Schwimmeinheit der Woche – " : "") + "Technik zuerst, solange du frisch bist. Qualität vor Metern.",
    set: "Pausen genau einhalten, das Tempo ist der Trainingsreiz.",
    cont: "1500 m ohne Pause = die Wettkampfdistanz. Gleichmäßig anschlagen, nicht schneller werden als geplant.",
    race: "Wenn du einen See mit Aufsicht erreichst: Neo anziehen, Orientierung alle 6–8 Züge üben.",
    easy: "Nur lockern.",
  };
  let note = notes[s.k];
  if (s.kop) note = "Schwimm-Rad-Koppel: direkt danach aufs Rad. Wechsel üben – Neo ausziehen, Helm, Schuhe – und die ersten Minuten auf dem Rad ruhig fahren." + (open ? " Freiwasser nur an bewachten Stellen, Boje mitnehmen." : "");
  return { title: "Schwimmen: " + name + (s.kop ? " → Rad" : ""), dur: Math.round((s.m / 100) * pace100), m: s.m, sub: s.m + " m", steps, note };
}

function intervalText(Z, ins) {
  if (ins.txt) return ins.txt + " @ " + bikeTarget(Z, ins.k);
  return ins.r + " × " + ins.m + "' " + BIKE[ins.k][2] + " @ " + bikeTarget(Z, ins.k) + ", " + ins.p + "' locker";
}

function bikeLong(s, w, Z) {
  if (s.act) return { title: "Rad aktivierend " + s.m + "'", dur: s.m, sub: "Rennwoche", steps: [s.m + "' locker, 3 × 1' zügig"], note: "Danach Rad checken: Reifen, Bremsen, Schaltung." };
  const steps = ["15' locker einfahren"];
  if (s.ins) steps.push(intervalText(Z, s.ins));
  steps.push("Rest @ " + bikeTarget(Z, "z2"));
  const note = w <= 13
    ? "Indoor auf dem XXPRO mit ROUVY. Viel trinken, Ventilator an."
    : "Draußen, wenn das Wetter passt – sonst indoor mit max. ~100' und denselben Intervallen (indoor ist dichter, kürzer reicht).";
  const title = s.m >= 75 ? "Rad lang " + fmtTime(s.m) : "Rad " + s.m + "'";
  return { title, dur: s.m, sub: s.ins ? BIKE[s.ins.k][2] + "-Block" : "Grundlage", steps, note };
}

function koppel(m, txt) {
  return { title: "Koppellauf " + m + "'", dur: m, sub: "direkt nach dem Rad", steps: [m + "' laufen, Wechsel unter 3' – " + (txt || "locker bis zügig, Hauptsache sauberer Laufstil")], note: "Die ersten Minuten fühlen sich schwer an – das ist der Trainingsreiz. Laufschuhe vorher bereitstellen." };
}

function longRun(s, Z) {
  const R = Z.run;
  return { title: "Longrun " + fmtTime(s.m), dur: s.m, sub: "@ " + R.locker + "/km", steps: [s.m + "' locker @ " + R.locker + "/km" + (s.ins ? " – " + s.ins.replace("HM-Tempo", "HM-Tempo (" + R.hm + "/km)") : "")], note: "Locker heißt wirklich locker – Nasenatmung sollte fast gehen." };
}

function raceUnit(k, Z) {
  const R = Z.run;
  if (k === "hm") {
    const pr = Z.thr * RUNF.hm;
    return { title: RACES.hm.name, dur: Math.round(21.0975 * pr), sub: RACES.hm.date, steps: ["Ziel sub 2:00 = 5:41/km", "Aktuelle Prognose aus deiner Schwelle: " + fmtPace(pr) + "/km ≈ " + fmtTime(21.0975 * pr), "km 1–3: 5–10 s langsamer als Zielpace · ab km 15 frei laufen"], note: "Formtest, nicht Saisonhöhepunkt. Danach eine Woche Regeneration." };
  }
  if (k === "sp")
    return { title: RACES.sp.name, dur: 80, sub: RACES.sp.date, steps: ["500 m Schwimmen: zügig, aber nicht über CSS", "20 km Rad @ " + bikeTarget(Z, "rsp") + (Z.lthr ? " · HF " + Z.hf(95, 99, 5) : " · HF Z4"), "5 km Lauf @ " + R["5k"] + "/km, km 1 bewusst kontrolliert"], note: "Generalprobe: Wechsel, Neo-Ausziehen, Startnummernband, Verpflegung. Notiere, was nicht geklappt hat. Datum bitte mit der Ausschreibung abgleichen." };
  return { title: RACES.ol.name, dur: 165, sub: RACES.ol.date, steps: ["1,5 km Schwimmen: erste 200 m kontrolliert, dann CSS+2–3s", "42 km Rad @ " + bikeTarget(Z, "rol") + (Z.lthr ? " · HF max. " + Math.round((Z.lthr * 94) / 100 - 5) : " · HF Z3, nicht höher") + " – das Rad gewinnt kein Rennen, aber es kann eins verlieren", "10 km Lauf: km 1–2 @ " + fmtPace(Z.thr * RUNF["10k"] + 10 / 60) + "/km, dann auf " + R["10k"] + "/km steigern"], note: "Hauptziel. Nichts Neues am Renntag: Material, Verpflegung, Ablauf genau wie in den Simulationen." };
}

// GK-Dauer realistisch: 4 Supersätze + Finisher ≈ 55 min mit 3 Sätzen, ≈ 40 min mit 2 Sätzen
const gkDur = (n) => (n === 3 ? 55 : 40);
const WARM = "5' Rad locker zum Aufwärmen, danach die Supersätze";
function gkUnit(w, day, warm, sub, note) {
  const n = gkSets(w, day);
  if (!n) return null;
  const o = { title: "Ganzkörper " + day, dur: (warm ? 5 : 0) + gkDur(n), sub: n + " Sätze · " + sub, ex: gkEx(w, day), note };
  if (warm) o.steps = [WARM];
  return o;
}
const NOTE_A = "Supersätze: Übung 1 und 2 im Wechsel, 60–90'' Pause nach dem Paar.";

function buildUnits(w, Z) {
  const wk = WEEKS[w - 1];
  if (wk.days) return buildFree(w, wk, Z);
  const U = [];
  const add = (day, id, tag, col, o) => o && U.push(Object.assign({ day, id, tag, col }, o));
  // Mo
  add("Mo", "mo-gk", "Kraft", COL.kraft, gkUnit(w, "A", true, "Beine-Schwerpunkt (Di ist frei)", NOTE_A));
  // Mi
  add("Mi", "mi-bike", "Rad", COL.rad, Object.assign(easyBike(wk.mi, Z), { sub: "@ " + bikeTarget(Z, "z2") + " · nach der Arbeit", note: "Bewusst locker – das ist der Erholungstag unter den Trainingstagen." }));
  // Do
  add("Do", "do-run", "Lauf", COL.lauf, runQuality(wk.do, Z));
  // Fr
  const frBike = bikeQuality(wk.fr, Z, false); // null = nur 5' Aufwärmen vor GK-B
  add("Fr", "fr-bike", "Rad", COL.rad, frBike);
  add("Fr", "fr-gk", "Kraft", COL.kraft, gkUnit(w, "B", !frBike, "Beine moderat, Core-Finisher", "Beine nur moderat – Samstag und Sonntag kommen die langen Einheiten. Schulter schonen fürs Schwimmen."));
  // Sa
  add("Sa", "sa-swim", "Schwimmen", COL.schwimm, swimUnit(wk.sw, Z, true));
  add("Sa", "sa-bike", "Rad", COL.rad, bikeLong(wk.sa, w, Z));
  if (wk.sa.kop) add("Sa", "sa-kop", "Koppel", COL.lauf, koppel(wk.sa.kop, wk.sa.kopTxt));
  // So
  if (wk.so.race) add("So", "so-race", "Rennen", COL.rennen, raceUnit(wk.so.race, Z));
  else add("So", "so-run", "Lauf", COL.lauf, longRun(wk.so, Z));
  return U;
}

function buildFree(w, wk, Z) {
  const U = [];
  const swims = DAYS.reduce((a, d) => a + (wk.days[d] || []).filter((s) => s.t === "swim").length, 0);
  DAYS.forEach((d) => {
    const list = wk.days[d] || [];
    list.forEach((s, i) => {
      const prev = list[i - 1];
      let o = null, tag, col;
      if (s.t === "runq") { o = runQuality(s, Z); tag = "Lauf"; col = COL.lauf; }
      else if (s.t === "lr") { o = longRun(s, Z); tag = "Lauf"; col = COL.lauf; }
      else if (s.t === "bikeE") { o = easyBike(s, Z); tag = "Rad"; col = COL.rad; if (list.some((x) => x.t === "gkB")) o.note = "Locker – dient zugleich als Aufwärmen für GK-B."; }
      else if (s.t === "bikeQ") { o = bikeQuality(s, Z, true); tag = "Rad"; col = COL.rad; if (prev && prev.t === "swim") o.sub += " · direkt nach dem Schwimmen"; }
      else if (s.t === "bikeL") { o = bikeLong(s, w, Z); tag = "Rad"; col = COL.rad; if (prev && prev.t === "swim") o.sub += " · direkt nach dem Schwimmen"; }
      else if (s.t === "kop") { o = koppel(s.m, s.txt); tag = "Koppel"; col = COL.lauf; }
      else if (s.t === "swim") { o = swimUnit(s, Z, swims === 1); tag = "Schwimmen"; col = COL.schwimm; }
      else if (s.t === "gkA") { o = gkUnit(w, "A", !prev, prev && prev.t === "runq" ? "direkt nach dem Lauf" : "Beine-Schwerpunkt", NOTE_A); tag = "Kraft"; col = COL.kraft; }
      else if (s.t === "gkB") { o = gkUnit(w, "B", !prev, "Beine moderat, Core-Finisher", "Beine nur moderat – morgen kommt der Longrun. Schulter schonen fürs Schwimmen."); tag = "Kraft"; col = COL.kraft; }
      else if (s.t === "race") { o = raceUnit(s.k, Z); tag = "Rennen"; col = COL.rennen; }
      if (o) U.push(Object.assign({ day: d, id: d.toLowerCase() + "-" + s.t + i, tag, col }, o));
    });
  });
  return U;
}

function weekLoad(w, Z) {
  const t = { schwimm: 0, rad: 0, lauf: 0, kraft: 0 };
  buildUnits(w, Z).forEach((u) => {
    const k = { Schwimmen: "schwimm", Rad: "rad", Lauf: "lauf", Koppel: "lauf", Kraft: "kraft" }[u.tag];
    if (k) t[k] += u.dur;
    else if (u.tag === "Rennen") {
      // grobe Aufteilung der Rennzeit
      const r = raceOf(w);
      if (r === "hm") t.lauf += u.dur;
      else { const sh = r === "sp" ? [0.15, 0.5, 0.35] : [0.2, 0.47, 0.33]; t.schwimm += u.dur * sh[0]; t.rad += u.dur * sh[1]; t.lauf += u.dur * sh[2]; }
    }
  });
  t.total = t.schwimm + t.rad + t.lauf + t.kraft;
  return t;
}

function weekDate(w, d) {
  const x = new Date(START);
  x.setDate(x.getDate() + (w - 1) * 7 + d);
  return x;
}
const ddmm = (x) => String(x.getDate()).padStart(2, "0") + "." + String(x.getMonth() + 1).padStart(2, "0") + ".";

if (typeof module !== "undefined") module.exports = { WEEKS, PHASES, RACES, START, DAYS, FREE_FROM, isFree, raceOf, gkEx, gkSets, buildUnits, weekLoad, makeZones, weekDate, ddmm, fmtPace, fmtTime, parsePace };
