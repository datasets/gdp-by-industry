// Builds three tidy CSVs from the UNSD National Accounts Main Aggregates
// Database (SNAAMA) workbooks fetched into archive/ by scripts/fetch.mjs:
//   data/gdp-by-industry.csv           value added by ISIC activity and GDP, current US dollars,
//                                      with each activity's share of total value added (our calculation)
//   data/gdp-by-industry-constant.csv  the same breakdown at constant 2020 prices in US dollars
//   data/notes.csv                     UNSD's footnotes on coverage and basis, with the years they apply to
// Fails if the source layout changes or a consistency check finds a case that
// is not in the hand-checked list of source anomalies below.
// Run from the dataset root: node scripts/build.mjs
import { writeFileSync } from "node:fs";
import { readSheet } from "./xlsx.mjs";

const A = (f) => `archive/${f}`;
const FIRST = 1970, LAST = 2024;

// UNSD item label -> our activity slug and ISIC Rev.3 sections
const ACT = [
  ["Agriculture, hunting, forestry, fishing (ISIC A-B)", "agriculture", "A-B", "Agriculture, hunting, forestry, fishing"],
  ["Mining, Manufacturing, Utilities (ISIC C-E)", "mining_manufacturing_utilities", "C-E", "Mining, manufacturing, utilities"],
  ["Manufacturing (ISIC D)", "manufacturing", "D", "Manufacturing"],
  ["Construction (ISIC F)", "construction", "F", "Construction"],
  ["Wholesale, retail trade, restaurants and hotels (ISIC G-H)", "trade_restaurants_hotels", "G-H", "Wholesale, retail trade, restaurants and hotels"],
  ["Transport, storage and communication (ISIC I)", "transport_storage_communication", "I", "Transport, storage and communication"],
  ["Other Activities (ISIC J-P)", "other_activities", "J-P", "Other activities"],
  ["Total Value Added", "total_value_added", "", "Total value added"],
  ["Gross Domestic Product (GDP)", "gdp", "", "Gross domestic product (GDP)"],
];
const BY_LABEL = new Map(ACT.map((a) => [a[0], a]));
const PARTS = ["agriculture", "mining_manufacturing_utilities", "construction", "trade_restaurants_hotels", "transport_storage_communication", "other_activities"];

// UN M49 groupings as UNSD's regions workbook uses them.
const WORLD = new Set([1]);
const REGION = new Set([2, 19, 142, 150, 9]); // Africa, Americas, Asia, Europe, Oceania
const SUBREGION = new Set([15, 202, 419, 21, 143, 30, 35, 34, 145, 151, 154, 39, 155, 53, 54, 57, 61]);
const INTERMEDIATE = new Set([14, 17, 18, 11, 29, 13, 5]); // parts of Sub-Saharan Africa and of Latin America and the Caribbean
const FORMER = new Set([200, 230, 530, 736, 810, 886, 720, 890]); // Czechoslovakia, Ethiopia, Netherlands Antilles, Sudan, USSR, two Yemens, Yugoslavia (all "Former")

// Hand-checked source anomalies (values kept as UNSD publishes them; listed in the README).
// 1. Manufacturing (D) above mining, manufacturing and utilities (C-E), which contains it.
const D_ABOVE_CE = {
  "Cabo Verde": "1970-1983", "Cook Islands": "2022-2023", "Marshall Islands": "1970-1992", "Nauru": "2004-2006",
  "Somalia": "1987", "Sudan": "2010", "Timor-Leste": "2024", "Tuvalu": "2000,2006-2007,2009-2014,2021-2024",
};
// 2. The six activity groups differ from total value added by more than 5%.
const PARTS_OFF = { "Italy": "1994", "Mexico": "1970-1992,2024" };
const expand = (s) => s.split(",").flatMap((p) => { const [a, b] = p.split("-").map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i); });
const listed = (tbl) => new Set(Object.entries(tbl).flatMap(([n, ys]) => expand(ys).map((y) => `${n}|${y}`)));

// Excel truncates sheet names to 31 characters.
function load(file, sheet, idHeader) {
  const rows = readSheet(A(file), sheet);
  const h = rows[2];
  if (h[0] !== idHeader || h[2] !== "IndicatorName" || h[3] !== FIRST || h[h.length - 1] !== LAST) throw new Error(`${file}: unexpected header ${JSON.stringify(h.slice(0, 4))} ... ${h[h.length - 1]}`);
  const years = h.slice(3);
  const out = [];
  for (const r of rows.slice(3)) {
    if (r[0] === "" || r[0] === undefined) continue;
    const a = BY_LABEL.get(r[2]);
    if (!a) continue; // expenditure components are left out
    years.forEach((y, i) => { const v = r[3 + i]; if (v !== "" && v !== undefined) { if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${file}: non-numeric ${v}`); out.push({ code: r[0], name: r[1], year: y, act: a[1], v }); } });
  }
  return out;
}

function areaType(code, isRegionFile) {
  if (!isRegionFile) return FORMER.has(code) ? "former_country" : "country";
  if (WORLD.has(code)) return "world";
  if (REGION.has(code)) return "region";
  if (SUBREGION.has(code)) return "subregion";
  if (INTERMEDIATE.has(code)) return "intermediate_region";
  throw new Error(`unknown region code ${code}`);
}

function series(kind) {
  const cap = kind === "current" ? "current" : "constant";
  const c = load(`Download-GDP${cap}-USD-countries.xlsx`, `Download-GDP${cap}-USD-countries`.slice(0, 31), "CountryID").map((x) => ({ ...x, type: areaType(x.code, false) }));
  const r = load(`Download-GDP${cap}-USD-regions.xlsx`, `Download-GDP${cap}-USD-regions`.slice(0, 31), "Region/SubregionID").map((x) => ({ ...x, type: areaType(x.code, true) }));
  const all = [...c, ...r];
  const key = new Map();
  for (const x of all) { const k = `${x.code}|${x.year}|${x.act}`; if (key.has(k)) throw new Error(`duplicate ${k}`); key.set(k, x); }
  return { all, key, nCountries: new Set(c.map((x) => x.code)).size, nRegions: new Set(r.map((x) => x.code)).size };
}

const cur = series("current");
const con = series("constant");
if (cur.nCountries !== 220 || cur.nRegions !== 30) throw new Error(`expected 220 countries and 30 regions, got ${cur.nCountries} and ${cur.nRegions}`);

// Checks on the current-price series.
const dce = listed(D_ABOVE_CE), off = listed(PARTS_OFF);
const seenD = new Set(), seenOff = new Set();
let maxDev = 0, nCompared = 0;
for (const x of cur.all) {
  if (x.act !== "total_value_added" || x.type !== "country") continue;
  const g = (a) => cur.key.get(`${x.code}|${x.year}|${a}`)?.v;
  const ce = g("mining_manufacturing_utilities"), d = g("manufacturing");
  if (d !== undefined && ce !== undefined && d > ce * 1.000001) {
    const k = `${x.name}|${x.year}`;
    if (!dce.has(k)) throw new Error(`manufacturing above C-E, not in the hand-checked list: ${k}`);
    seenD.add(k);
  }
  const parts = PARTS.map(g);
  if (parts.some((p) => p === undefined)) continue;
  const dev = Math.abs(parts.reduce((s, p) => s + p, 0) / x.v - 1) * 100;
  nCompared++;
  if (dev > 5) {
    const k = `${x.name}|${x.year}`;
    if (!off.has(k)) throw new Error(`activities differ from total value added by ${dev.toFixed(1)}%, not in the hand-checked list: ${k}`);
    seenOff.add(k);
  } else maxDev = Math.max(maxDev, dev);
}
for (const k of dce) if (!seenD.has(k)) throw new Error(`listed anomaly no longer in the source (update the list and README): D above C-E ${k}`);
for (const k of off) if (!seenOff.has(k)) throw new Error(`listed anomaly no longer in the source (update the list and README): parts vs total ${k}`);
// Negative activity values occur in UNSD's data for a few small economies (kept; counted here, listed in the README).
const negatives = cur.all.filter((x) => x.v < 0);
if (negatives.some((x) => x.act === "total_value_added" || x.act === "gdp")) throw new Error("negative total value added or GDP");
const negAreas = [...new Set(negatives.map((x) => x.name))].sort();

// Write CSVs.
const cell = (v) => (typeof v === "string" && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const LABEL = new Map(ACT.map((a) => [a[1], a]));
const ORDER = new Map(ACT.map((a, i) => [a[1], i]));
const sortRows = (rows) => rows.sort((a, b) => a.code - b.code || a.year - b.year || ORDER.get(a.act) - ORDER.get(b.act));
function write(path, header, rows) {
  writeFileSync(path, [header.join(","), ...rows.map((r) => r.map(cell).join(","))].join("\n") + "\n");
  console.log(path, rows.length, "rows");
}
const round = (v, d) => { const f = 10 ** d; return Math.round(v * f) / f; };

write("data/gdp-by-industry.csv",
  ["area_code", "area", "area_type", "year", "activity", "isic_rev3", "activity_label", "value_usd", "share_of_value_added_pct"],
  sortRows([...cur.all]).map((x) => {
    const tva = cur.key.get(`${x.code}|${x.year}|total_value_added`)?.v;
    const share = x.act === "gdp" || tva === undefined ? "" : round((x.v / tva) * 100, 3);
    const a = LABEL.get(x.act);
    return [x.code, x.name, x.type, x.year, x.act, a[2], a[3], Math.round(x.v), share];
  }));

write("data/gdp-by-industry-constant.csv",
  ["area_code", "area", "area_type", "year", "activity", "isic_rev3", "activity_label", "value_usd_2020_prices"],
  sortRows([...con.all]).map((x) => { const a = LABEL.get(x.act); return [x.code, x.name, x.type, x.year, x.act, a[2], a[3], Math.round(x.v)]; }));

// Footnotes: one row per area, activity, footnote and series, with the years compacted to ranges.
function ranges(ys) {
  const out = []; let s = ys[0], p = ys[0];
  for (const y of ys.slice(1).concat([null])) { if (y === p + 1) { p = y; continue; } out.push(s === p ? `${s}` : `${s}-${p}`); s = p = y; }
  return out.join(",");
}
const notes = [];
for (const [kind, cap] of [["current", "current"], ["constant", "constant"]]) {
  const rows = readSheet(A(`Download-GDP${cap}-USD-countries.xlsx`), `Download-Footnotes-${cap}`);
  const h = rows[0];
  if (h[0] !== "CountryID" || h[3] !== "Footnote" || h[4] !== FIRST) throw new Error(`footnotes ${cap}: unexpected header`);
  const years = h.slice(4);
  for (const r of rows.slice(1)) {
    if (r[0] === "" || r[0] === undefined) continue;
    const a = BY_LABEL.get(r[2]);
    if (!a) continue;
    const ys = years.filter((y, i) => r[4 + i] === "X");
    if (!ys.length) continue;
    notes.push({ code: r[0], name: r[1], act: a[1], note: String(r[3]).trim().replace(/\s+/g, " "), kind, years: ranges(ys) });
  }
}
notes.sort((a, b) => a.code - b.code || ORDER.get(a.act) - ORDER.get(b.act) || a.kind.localeCompare(b.kind) || a.note.localeCompare(b.note));
const nk = new Set();
for (const n of notes) { const k = `${n.code}|${n.act}|${n.kind}|${n.note}`; if (nk.has(k)) throw new Error(`duplicate note ${k}`); nk.add(k); }
write("data/notes.csv", ["area_code", "area", "activity", "series", "years", "note"], notes.map((n) => [n.code, n.name, n.act, n.kind, n.years, n.note]));

console.log(`checks: ${nCompared} country-years compared; activity groups within ${maxDev.toFixed(2)}% of total value added outside ${seenOff.size} listed cases; ${seenD.size} listed D > C-E cases; ${negatives.length} negative activity values (current prices) in ${negAreas.join(", ")}`);
