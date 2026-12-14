/* =====================================================================
   Triathlon-Plan Xanten 2027 — Oberfläche
   Erwartet: React, ReactDOM, Fig, store (aus lib.js) und plan.js
   ===================================================================== */
const h = React.createElement;
const KEY = "triplan:v1";

const FIGMAP = {
  "LH-Bankdrücken": "bench", "KH-Bankdrücken": "bench", "French Press": "bench",
  Ausfallschritt: "lunge", "KH-Squat": "squat", Kreuzheben: "hinge", "Rumänisches Kreuzheben": "hinge",
  "Wadenheben einbeinig, langsam": "calf", "Einbeiniger Balance-Stand": "calf",
  "KH-Rudern vorgebeugt": "row", "KH-Rudern einarmig": "row", Außenrotation: "rot",
  "KH-Schulterdrücken sitzend": "ohp", "Russian Twist": "twist", Seitstütz: "plank",
  "Beinheben liegend": "legraise", "KH-Crunch": "crunch", "KH-Curls": "curl", "Hammer-Curls": "curl",
  "Überkopf-Trizepsdrücken": "ohext", Einbeinsprung: "jump", "Farmers Walk": "carry",
  "Dead Bug": "legraise", "Bird Dog": "plank", "Pallof Press (Anti-Rotation)": "twist", "Hollow Hold": "legraise",
};
const UNITFIG = { Lauf: "run", Koppel: "run", Rad: "bike", Schwimmen: "swim", Rennen: "run" };
const yt = (n) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(n + " Technik");
const DISC = [
  ["schwimm", "Schwimmen", "#0e7490"],
  ["rad", "Rad", "#2f7a3a"],
  ["lauf", "Laufen", "#c24e1e"],
  ["kraft", "Kraft", "#6b4fa8"],
];
const hrs = (m) => (m / 60).toLocaleString("de-DE", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

function currentWeek() {
  const d = Math.floor((Date.now() - START.getTime()) / 86400000);
  const w = Math.floor(d / 7) + 1;
  return w >= 1 && w <= WEEKS.length ? w : null;
}

function banners(w) {
  const wk = WEEKS[w - 1], B = [];
  const prev = WEEKS[w - 2];
  if (!prev || prev.ph !== wk.ph) B.push(["phasebn", "Neue Phase: " + PHASES[wk.ph].name + ".", PHASES[wk.ph].text]);
  if (w === 1) B.push(["rest", "Wiedereinstieg nach Krankheit.", "Alles locker, keine Intensität, Kraft mit 2 Sätzen und etwa 70–80 % der üblichen Gewichte. Fühlt sich eine Einheit zäh an oder ist der Puls bei lockerem Tempo ungewöhnlich hoch: kürzen oder auslassen. Bei Fieber oder Beschwerden im Brustkorb pausieren."]);
  if (w === 1) B.push(["swim", "Trainer einrichten.", "XXPRO mit 11-fach-Kassette und 142×12-Adapter, Firmware-Update über die ThinkRider-App, dann in ROUVY koppeln. FR255: „Herzfrequenz übertragen“ starten und in ROUVY als HF-Sensor wählen."]);
  if (w === 2) B.push(["rest", "Weihnachten.", "Noch locker, ohne Tests. Tage verschieben ist ok – Dienstag bleibt frei, nichts doppelt nachholen."]);
  if (w === 3) B.push(["swim", "Testwoche über Silvester.", "Do 31.12. Lauftest, Fr 01.01. Ramp-Test auf dem XXPRO, Sa 02.01. CSS-Test im Bad. Innerhalb der Woche verschieben ist ok. Danach Schwellenpace, Schwellen-HF, FTP und CSS oben eintragen – ab dann stehen bei jeder Einheit deine Werte."]);
  if (wk.typ === "t" && w > 3) B.push(["swim", "Testwoche.", "Do Lauftest, Fr Ramp-Test, Sa CSS-Test. Neue Werte eintragen – alle Zonen passen sich an."]);
  if (wk.typ === "e") B.push(["rest", "Entlastungswoche.", "Umfang deutlich runter, Intensität nur kurz. Hier wird die Anpassung der letzten Wochen eingefahren – nichts nachholen." + (wk.tests ? " Di CSS-Test und Do Ramp-Test für die letzten Zonen vor Xanten." : "")]);
  if (wk.typ === "r") B.push(["rest", "Regeneration nach dem Rennen.", "Nur locker, Kraft in der leichten Version."]);
  if (wk.typ === "tp") B.push(["rest", "Taper.", "Umfang runter, kurze Schärfe bleibt. Müde Beine in dieser Woche sind normal – die Frische kommt zum Renntag."]);
  const rc = raceOf(w);
  if (rc && !isFree(w)) B.push(["race", "Rennwoche: " + RACES[rc].name + ".", "Alles kurz und aktivierend, GK-B entfällt, GK-A nur leicht. Schlaf und Essen sind jetzt das Training."]);
  if (rc && isFree(w)) B.push(["race", "Rennwoche: " + RACES[rc].name + ".", "Freitag ist frei statt Sonntag. Alles kurz und aktivierend, GK-B entfällt, GK-A nur leicht. Schlaf und Essen sind jetzt das Training."]);
  if (wk.sim) B.push(["swim", "Renn-Simulation am Mittwoch.", "Schwimmen, Rad und Lauf direkt hintereinander, mit Wechseln, Renn-Verpflegung und Material wie in Xanten. Notiere, was nicht passt."]);
  if (w === 13) B.push(["swim", "Ab jetzt Samstag draußen, wenn das Wetter passt.", "Indoor bleibt die Ausweichlösung mit max. ~100'."]);
  if (w === 15) B.push(["rest", "Ostern.", "Fällt in die Entlastungswoche. Wenn du verreist: Laufschuhe reichen, Rad und Schwimmen dürfen ausfallen."]);
  if (w === 16) B.push(["swim", "Koppelläufe starten.", "Direkt nach dem Rad loslaufen, Schuhe vorher bereitstellen. Die ersten Minuten fühlen sich schwer an – genau das trainierst du."]);
  if (w === FREE_FROM) B.push(["swim", "Neue Wochenstruktur ab 31.05.", "Keine Bürotage mehr: Sonntag ist jetzt Ruhetag, der Dienstag wird Trainingstag. Die langen Einheiten liegen unter der Woche (Mi Rad lang + Koppel, Fr Longrun), Samstag ist kurz. Höchstens 2,5 h pro Tag. Schwimmen dienstags, jede zweite Woche zusätzlich samstags als Schwimm-Rad-Koppel – gern im Freiwasser, nie allein, Boje mitnehmen."]);
  if (w === 26) B.push(["race", "Datum Bocholt prüfen.", "Ausgeschrieben ist „Mitte Juni“. Liegt das Rennen eine Woche später, sag Bescheid – dann verschiebe ich Taper und Rennwoche."]);
  return B;
}

function Tick({ on, onClick }) {
  return h("button", { className: "tick" + (on ? " on" : ""), "aria-label": "Einheit erledigt", onClick },
    on && h("svg", { viewBox: "0 0 12 12", fill: "none" }, h("path", { d: "M2 6.2L4.7 9L10 3.2", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })));
}

function Bars({ loads, week, onPick }) {
  const max = Math.max(...loads.map((l) => l.total));
  return h("div", { className: "bars", role: "group", "aria-label": "Wochenumfang" },
    loads.map((l, i) => {
      const wk = WEEKS[i];
      const rc = raceOf(i + 1);
      const race = rc ? RACES[rc].short : null;
      return h("button", {
        key: i, className: "bar" + (i + 1 === week ? " on" : "") + (["e", "r", "tp", "k"].includes(wk.typ) ? " rest" : ""),
        title: "Woche " + (i + 1) + ": " + hrs(l.total) + " h" + (race ? " · " + RACES[rc].name : ""),
        "aria-label": "Woche " + (i + 1), onClick: () => onPick(i + 1),
      },
        race && h("span", { className: "raceMark" }, race),
        h("span", { className: "stack", style: { height: (l.total / max) * 100 + "%" } },
          DISC.slice().reverse().map(([k, , c]) => h("span", { key: k, style: { flexGrow: l[k], background: c } }))));
    }));
}

function Settings({ inp, set }) {
  const [t4, setT4] = React.useState("");
  const [t2, setT2] = React.useState("");
  const a = parsePace(t4), b = parsePace(t2);
  const css = a && b && a > b ? fmtPace((a - b) / 2) : null; // (t400−t200)/200 m → pro 100 m
  const field = (k, label, ph, unit) =>
    h("label", { className: "fld" }, h("span", null, label),
      h("input", { className: "wt", type: "text", inputMode: "decimal", placeholder: ph, value: inp[k] || "", onChange: (e) => set(k, e.target.value) }),
      h("em", null, unit));
  return h("details", { className: "card settings" },
    h("summary", null, "Deine Werte", h("span", null, inp.ftp ? "FTP " + inp.ftp + " W · Schwelle " + inp.thr : "nach den Tests eintragen")),
    h("div", { className: "fgrid" },
      field("thr", "Schwellenpace", "5:40", "min/km"),
      field("lthr", "Schwellen-HF", "z. B. 168", "bpm"),
      field("ftp", "FTP", "z. B. 200", "Watt"),
      field("css", "CSS", "z. B. 2:15", "min/100 m")),
    h("div", { className: "cssCalc" },
      h("b", null, "CSS-Rechner"),
      h("label", null, "400 m", h("input", { className: "wt", placeholder: "8:40", value: t4, onChange: (e) => setT4(e.target.value) })),
      h("label", null, "200 m", h("input", { className: "wt", placeholder: "4:05", value: t2, onChange: (e) => setT2(e.target.value) })),
      css ? h("button", { onClick: () => set("css", css) }, "CSS " + css + " übernehmen") : h("span", { className: "hint" }, "Zeiten aus dem CSS-Test (m:ss)")),
    h("p", { className: "hint" }, "Gespeichert wird nur in diesem Browser."));
}

function Zones({ Z }) {
  const row = (a, b, key) => h("div", { className: "zrow" + (key ? " key" : ""), key: a }, h("span", null, a), h("b", null, b));
  const bk = (k) => { const b = Z.bike(k); return row(b.name, b.w ? b.w + " · " + b.pct : b.pct, k === "rol"); };
  return h("details", { className: "card zones" },
    h("summary", null, "Zonen", h("span", null, "Lauf · Rad · Schwimmen" + (Z.lthr ? " · HF" : ""))),
    h("div", { className: "zgroup" }, "Laufen (min/km)"),
    row("Locker / Longrun", Z.run.locker), row("HM-Tempo", Z.run.hm), row("Schwelle", Z.run.thr, true), row("10k-Tempo", Z.run["10k"]), row("5k-Tempo", Z.run["5k"]), row("VO2-Intervalle", Z.run.vo2),
    h("div", { className: "zgroup" }, "Rad" + (Z.ftp ? " (FTP " + Z.ftp + " W)" : " – FTP eintragen für Watt")),
    ["z2", "tempo", "sst", "thr", "vo2", "rsp", "rol"].map(bk),
    h("div", { className: "zgroup" }, "Schwimmen" + (Z.css ? "" : " – CSS eintragen für Pace")),
    row("Locker", Z.swim.locker), row("Ausdauer", Z.swim.aus), row("CSS (Dauertempo)", Z.swim.css, true), row("Schnell", Z.swim.fast),
    Z.lthr && h(React.Fragment, null,
      h("div", { className: "zgroup" }, "Herzfrequenz (Laufen · Rad ≈ 5 Schläge tiefer)"),
      HFZ.map(([n, lo, hi]) => row(n, Z.hf(lo, hi) + " · Rad " + Z.hf(lo, hi, 5), n.startsWith("Z3")))),
    h("p", { className: "hint", style: { padding: "0 14px 12px" } }, "Im Rennen fährst du nach HF und Gefühl – das Training mit Watt kalibriert genau dieses Gefühl."));
}

function Unit({ u, done, open, onTick, onToggle, weights, setW }) {
  return h("div", { className: "unit" + (done ? " done" : "") },
    h("div", { className: "uHead", onClick: onToggle },
      h(Tick, { on: done, onClick: (e) => { e.stopPropagation(); onTick(); } }),
      h("span", { className: "tag", style: { background: u.col } }, u.tag),
      h("span", { className: "uTitle" }, h("strong", null, u.title), h("em", null, fmtTime(u.dur) + " · " + u.sub)),
      h("span", { className: "caret" }, open ? "▲" : "▼")),
    open && h("div", { className: "uBody" },
      u.steps && h("div", { className: "steps" },
        UNITFIG[u.tag] && h(Fig, { kind: UNITFIG[u.tag] }),
        h("ol", null, u.steps.map((s, i) => h("li", { key: i }, s)))),
      u.note && h("p", { className: "note" }, u.note),
      u.ex && u.ex.map((x, i) => h(React.Fragment, { key: i },
        x.ss && h("div", { className: "ssLabel" }, x.ss),
        h("div", { className: "ex" },
          h(Fig, { kind: FIGMAP[x.name] || "default" }),
          h("span", { className: "exName" }, h("a", { href: yt(x.name), target: "_blank", rel: "noopener noreferrer" }, x.name), h("span", null, x.sets)),
          h("input", { className: "wt", type: "text", inputMode: "decimal", placeholder: "kg", value: weights[x.name] || "", onChange: (e) => setW(x.name, e.target.value) }))))));
}

function App() {
  const [st, setSt] = React.useState(null);
  const [open, setOpen] = React.useState({});
  useEffect(() => {
    let s = null;
    try { const r = store.get(KEY); if (r && r.value) s = JSON.parse(r.value); } catch (e) {}
    // v2: Plan beginnt am 14.12. statt 07.12. → gespeicherte Haken eine Woche nach vorn
    if (s && !s.v) {
      const t = {};
      Object.keys(s.ticks || {}).forEach((k) => { const [wn, id] = [parseInt(k, 10), k.slice(k.indexOf(":") + 1)]; if (wn > 1) t[wn - 1 + ":" + id] = s.ticks[k]; });
      s = Object.assign({}, s, { ticks: t, week: currentWeek() || 1, v: 2 });
      try { store.set(KEY, JSON.stringify(s)); } catch (e) {}
    }
    setSt(Object.assign({ week: currentWeek() || 1, ticks: {}, weights: {}, inp: { thr: "5:40" }, v: 2 }, s || {}));
  }, []);
  const save = (n) => { setSt(n); try { store.set(KEY, JSON.stringify(n)); } catch (e) {} };
  if (!st) return h("div", { className: "wrap" }, h("div", { className: "loading" }, "Plan wird geladen …"));

  const w = st.week, wk = WEEKS[w - 1];
  const Z = makeZones(st.inp);
  const U = buildUnits(w, Z);
  const loads = WEEKS.map((_, i) => weekLoad(i + 1, Z));
  const L = loads[w - 1];
  const go = (n) => save(Object.assign({}, st, { week: Math.min(WEEKS.length, Math.max(1, n)) }));
  const tick = (id) => { const k = w + ":" + id; save(Object.assign({}, st, { ticks: Object.assign({}, st.ticks, { [k]: !st.ticks[k] }) })); };
  const setW = (n, v) => save(Object.assign({}, st, { weights: Object.assign({}, st.weights, { [n]: v }) }));
  const setInp = (k, v) => save(Object.assign({}, st, { inp: Object.assign({}, st.inp, { [k]: v }) }));
  const doneN = U.filter((u) => st.ticks[w + ":" + u.id]).length;
  const cw = currentWeek();

  return h("div", { className: "wrap" },
    h("div", { className: "masthead" },
      h("h1", null, "Triathlon Xanten 2027"),
      h("p", null, "Olympisch 05.09. · Sprint Bocholt Mitte Juni · HM Duisburg 02.05.")),
    h("div", { className: "card ramp" },
      h("div", { className: "rampTop" },
        h("div", null, h("span", { className: "kmBig" }, hrs(L.total)), h("span", { className: "kmUnit" }, "h diese Woche")),
        h("div", { className: "phase" }, PHASES[wk.ph].name, h("div", { className: "phaseSub" }, "Woche " + w + " von " + WEEKS.length + " · " + doneN + "/" + U.length + " erledigt"))),
      h("div", { className: "split" }, DISC.map(([k, n, c]) => h("span", { key: k }, h("i", { style: { background: c } }), n + " " + hrs(L[k])))),
      h(Bars, { loads, week: w, onPick: go }),
      h("div", { className: "nav" },
        h("button", { onClick: () => go(w - 1), disabled: w === 1 }, "Zurück"),
        h("button", { onClick: () => go(w + 1), disabled: w === WEEKS.length }, "Weiter"),
        cw && cw !== w && h("button", { onClick: () => go(cw) }, "Heute"),
        h("span", { className: "navDate" }, ddmm(weekDate(w, 0)) + " – " + ddmm(weekDate(w, 6)) + weekDate(w, 6).getFullYear()))),
    h(Settings, { inp: st.inp, set: setInp }),
    banners(w).map(([cls, b, t], i) => h("div", { key: i, className: "banner " + cls }, h("b", null, b), " ", t)),
    h(Zones, { Z }),
    DAYS.map((d, di) => {
      const du = U.filter((u) => u.day === d);
      const label = d + " " + ddmm(weekDate(w, di));
      if (!du.length) return h("div", { key: d, className: "day" }, h("p", { className: "groupLabel" }, label), h("div", { className: "restday" }, "Trainingsfrei"));
      const mins = du.reduce((a, u) => a + u.dur, 0);
      return h("div", { key: d, className: "day" },
        h("p", { className: "groupLabel" }, label, h("span", null, fmtTime(mins) + (d === "Mi" && !isFree(w) ? " · locker" : "") + (d === "Sa" && isFree(w) ? " · kurz" : ""))),
        du.map((u) => h(Unit, {
          key: u.id, u, done: !!st.ticks[w + ":" + u.id], open: !!open[w + ":" + u.id],
          onTick: () => tick(u.id), onToggle: () => setOpen(Object.assign({}, open, { [w + ":" + u.id]: !open[w + ":" + u.id] })),
          weights: st.weights, setW,
        })));
    }),
    h("div", { className: "reset" },
      h("button", { onClick: () => { const t = {}; Object.keys(st.ticks).forEach((k) => { if (!k.startsWith(w + ":")) t[k] = st.ticks[k]; }); save(Object.assign({}, st, { ticks: t })); } }, "Haken dieser Woche zurücksetzen"),
      h("span", null, "Haken, Gewichte und Werte bleiben in diesem Browser gespeichert.")));
}

ReactDOM.createRoot(document.getElementById("root")).render(h(App));
