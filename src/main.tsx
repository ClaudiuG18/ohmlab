import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  History,
  Moon,
  Sun,
  Copy,
  Check,
  RotateCcw,
  ChevronDown,
  Bookmark,
  ArrowRight,
  X,
  BookOpen,
} from "lucide-react";
import { Resistor, paint } from "./Resistor";
import {
  decode,
  encode,
  units,
  factors,
  tolerance,
  tcr,
  scale,
} from "./calculator";
import "./style.css";

const initial = [4, 7, 2, 10];
function readSaved(): number[][] {
  try {
    return JSON.parse(localStorage.getItem("ohmlab") || "[]");
  } catch {
    return [];
  }
}
function App() {
  const [de, language] = useState(false),
    [dark, theme] = useState(false),
    [reverse, mode] = useState(false);
  const [bands, set] = useState(initial),
    [raw, input] = useState("4.7"),
    [unit, changeUnit] = useState(1);
  const [saved, save] = useState(readSaved),
    [history, show] = useState(false),
    [active, focus] = useState(-1),
    [copied, copy] = useState(false);
  const t = (en: string, ger: string) => (de ? ger : en);
  const colors = t(
    "Black Brown Red Orange Yellow Green Blue Violet Gray White Gold Silver",
    "Schwarz Braun Rot Orange Gelb Grün Blau Violett Grau Weiß Gold Silber",
  ).split(" ");
  const count = bands.length,
    width = count === 4 ? 2 : 3;
  const encoded = encode(raw, unit, count);
  const invalid = reverse && !encoded;
  const current =
    reverse && encoded ? [...encoded, ...bands.slice(width + 1)] : bands;
  const r = decode(current);
  const fmt = (n: number) =>
    Number(n.toPrecision(11)).toLocaleString(de ? "de-DE" : "en-US", {
      maximumSignificantDigits: 11,
    });
  const ohms = (n: number, s = scale(n)) => fmt(n / 1000 ** s) + " " + units[s];
  const label =
    ohms(r.value) +
    " ±" +
    fmt(r.percent) +
    "%" +
    (r.ppm ? " · " + r.ppm + " ppm/K" : "");
  const exists = saved.some((b) => b.join() == current.join());
  const roles = [
    ...Array.from({ length: width }, (_, i) =>
      de
        ? i + 1 + ". Ziffer"
        : ["First digit", "Second digit", "Third digit"][i],
    ),
    t("Multiplier", "Multiplikator"),
    t("Tolerance", "Toleranz"),
    t("Temp. coefficient", "Temperaturkoeff."),
  ];
  function options(i: number) {
    return paint
      .map((_, j) => j)
      .filter((j) =>
        i < width
          ? j < 10 && (i > 0 || j > 0)
          : i === width
            ? true
            : i === width + 1
              ? j in tolerance
              : j in tcr,
      );
  }
  const meaning = (i: number, j: number) =>
    i < width
      ? j
      : i === width
        ? "× " + fmt(factors[j])
        : i === width + 1
          ? "±" + fmt(tolerance[j]) + "%"
          : tcr[j] + " ppm/K";
  function load(b: number[], rev = false) {
    set(b);
    mode(rev);
    const n = decode(b).value,
      s = scale(n);
    input(
      String(Number((n / 1000 ** s).toPrecision(10))).replace(
        ".",
        de ? "," : ".",
      ),
    );
    changeUnit(s);
    show(false);
  }
  function resize(n: number) {
    const digits = encode(String(r.value), 0, n);
    const fallback = n === 4 ? [4, 7, 2] : [4, 7, 0, 1];
    const next = [
      ...(digits || fallback),
      current[width + 1],
      ...(n === 6 ? [r.ppm ? current[5] : 1] : []),
    ];
    if (reverse) set(next);
    else if (!digits) {
      load(current, true);
      set(next);
    } else set(next);
  }
  function persist(list: number[][]) {
    save(list);
    try {
      localStorage.setItem("ohmlab", JSON.stringify(list));
    } catch {}
  }
  useEffect(() => {
    document.documentElement.lang = de ? "de" : "en";
  }, [de]);
  useEffect(() => {
    copy(false);
  }, [label]);
  const h = t("Saved calculations", "Gespeicherte Werte");
  const reset = t("Reset", "Zurücksetzen");
  return (
    <div className={dark ? "app dark" : "app"}>
      <header>
        <nav className="flex items-center justify-between">
          <strong className="flex items-center gap-2">
            <b>Ω</b>OhmLab
          </strong>
          <div className="flex items-center gap-2">
            <button title={h} onClick={() => show(!history)}>
              <History />
              <span className="hidden sm:inline">
                {t("History", "Verlauf")}
              </span>
              {saved.length || ""}
            </button>
            <button
              onClick={() => language(!de)}
              title={t("Deutsch", "English")}
            >
              {de ? "DE" : "EN"}
            </button>
            <button
              onClick={() => theme(!dark)}
              title={t("Switch theme", "Design wechseln")}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </nav>
      </header>
      <main>
        {history && (
          <section className="history">
            <div className="flex justify-between items-center">
              <strong>{h}</strong>
              <button
                title={t("Close", "Schließen")}
                onClick={() => show(false)}
              >
                <X />
              </button>
            </div>
            {!saved.length ? (
              <p>
                {t(
                  "Select Save below to keep a calculation here.",
                  "Mit Speichern kannst du Ergebnisse hier ablegen.",
                )}
              </p>
            ) : (
              saved.map((b, k) => (
                <div className="flex justify-between" key={k}>
                  <button onClick={() => load(b)}>
                    {b.map((j, i) => (
                      <i key={i} style={{ background: paint[j] }} />
                    ))}
                    {ohms(decode(b).value)} ±{fmt(decode(b).percent)}%{" "}
                    {b.length === 6 ? decode(b).ppm + " ppm/K" : ""}
                  </button>
                  <button
                    title={t("Remove", "Entfernen")}
                    onClick={() => persist(saved.filter((_, i) => i !== k))}
                  >
                    <X />
                  </button>
                </div>
              ))
            )}
          </section>
        )}
        <h1>{t("Resistor Calculator", "Widerstandsrechner")}</h1>
        <p>
          {t(
            "Read resistor color bands or find the colors for a resistance value.",
            "Lies Farbringe ab oder bestimme die Farben für einen Widerstandswert.",
          )}
        </p>
        <section>
          <div className="toolbar flex flex-wrap items-center justify-between gap-3">
            <div className="tabs">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  aria-pressed={reverse === v}
                  onClick={() => {
                    if (reverse !== v) load(current, v);
                  }}
                >
                  {v ? t("Value", "Wert") : t("Colors", "Farben")}
                  <ArrowRight />
                  {v ? t("Colors", "Farben") : t("Value", "Wert")}
                </button>
              ))}
            </div>
            <div className="tabs">
              {[4, 5, 6].map((n) => (
                <button
                  key={n}
                  aria-pressed={count === n}
                  onClick={() => resize(n)}
                >
                  {n} {t("bands", "Ringe")}
                </button>
              ))}
            </div>
          </div>
          {reverse && (
            <div className="entry flex flex-wrap items-center gap-2">
              <label htmlFor="value">{t("Resistance", "Widerstand")}</label>
              <input
                id="value"
                value={raw}
                inputMode="decimal"
                onChange={(e) => input(e.target.value)}
              />
              <select
                aria-label={t("Unit", "Einheit")}
                value={unit}
                onChange={(e) => changeUnit(+e.target.value)}
              >
                {units.map((u, i) => (
                  <option value={i} key={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="stage">
            {invalid ? (
              <p role="alert">
                {t(
                  "Enter a positive value with up to " +
                    width +
                    " significant digits in the range ",
                  "Gib einen positiven Wert mit maximal " +
                    width +
                    " signifikanten Stellen ein. Bereich ",
                )}
                {ohms(10 ** (width - 1) * 0.01)} –{" "}
                {ohms((10 ** width - 1) * 1e9)}
              </p>
            ) : (
              <Resistor bands={current} active={active} />
            )}
          </div>
          <div className="fields">
            {current.map((c, i) => (
              <label
                key={i}
                onMouseEnter={() => focus(i)}
                onMouseLeave={() => focus(-1)}
              >
                <small>{i + 1}</small> {roles[i]}
                <div className="picker">
                  <i
                    style={{
                      background:
                        invalid && i <= width ? "transparent" : paint[c],
                    }}
                  />
                  {invalid && i <= width ? "—" : colors[c]}
                  {(!reverse || i > width) && (
                    <>
                      <ChevronDown />
                      <select
                        aria-label={roles[i]}
                        value={c}
                        onFocus={() => focus(i)}
                        onBlur={() => focus(-1)}
                        onChange={(e) =>
                          set(
                            current.map((v, k) =>
                              k === i ? +e.target.value : v,
                            ),
                          )
                        }
                      >
                        {options(i).map((j) => (
                          <option key={j} value={j}>
                            {colors[j]} · {meaning(i, j)}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                </div>
              </label>
            ))}
          </div>
          {!invalid && (
            <div className="result" aria-live="polite">
              <div>
                <p>{t("Resistance", "Widerstand")}</p>
                <div className="flex items-center gap-2">
                  <strong>{ohms(r.value)}</strong>
                  <button
                    title={t("Copy", "Kopieren")}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(label);
                        copy(true);
                        setTimeout(() => copy(false), 1600);
                      } catch {
                        window.prompt(
                          t("Copy result", "Ergebnis kopieren"),
                          label,
                        );
                      }
                    }}
                  >
                    {copied ? <Check /> : <Copy />}
                  </button>
                </div>
              </div>
              <div>
                <p>{roles[width + 1]}</p>±{fmt(r.percent)}%
              </div>
              <div>
                <p>Minimum</p>
                {ohms(r.min)}
              </div>
              <div>
                <p>Maximum</p>
                {ohms(r.max)}
              </div>
              {r.ppm && (
                <div>
                  <p>TCR</p>
                  {r.ppm} ppm/K
                </div>
              )}
            </div>
          )}
          <footer className="flex flex-wrap gap-2 items-center justify-between">
            <span>
              {!invalid &&
                r.base + " × " + fmt(r.factor) + " Ω = " + ohms(r.value)}
            </span>
            <div className="flex gap-2">
              <button onClick={() => load(initial)}>
                <RotateCcw />
                {reset}
              </button>
              <button
                className="save"
                disabled={invalid || exists}
                onClick={() => persist([current, ...saved].slice(0, 20))}
              >
                {exists ? <Check /> : <Bookmark />}
                {exists ? t("Saved", "Gespeichert") : t("Save", "Speichern")}
              </button>
            </div>
          </footer>
        </section>
        <details>
          <summary>
            <BookOpen />
            {t("Color code reference", "Farbcodetabelle")}
            <ChevronDown />
          </summary>
          <table>
            <thead>
              <tr>
                {[
                  t("Color", "Farbe"),
                  t("Digit", "Ziffer"),
                  "×",
                  "±",
                  "ppm/K",
                ].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {colors.map((s, j) => (
                <tr key={s}>
                  <td>
                    <i style={{ background: paint[j] }} />
                    {s}
                  </td>
                  <td>{j < 10 ? j : "–"}</td>
                  <td>{fmt(factors[j])}</td>
                  <td>{tolerance[j] ? fmt(tolerance[j]) + "%" : "–"}</td>
                  <td>{tcr[j] || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
