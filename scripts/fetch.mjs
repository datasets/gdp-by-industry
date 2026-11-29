// Downloads the UN Statistics Division's National Accounts Main Aggregates
// Database (SNAAMA) workbooks "GDP and its breakdown at current prices in US
// Dollars" and "... at constant 2020 prices in US Dollars" (all countries; all
// regions/subregions), from the keyless links on
// https://unstats.un.org/unsd/snaama/Downloads, plus the pages that give the
// terms of use, methodology and fiscal-year notes, into archive/. Each file is
// recorded with its URL, size and SHA-256 in archive/sources.json.
// Run from the dataset root: node scripts/fetch.mjs
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://unstats.un.org/unsd/amaapi/api/file";
const S = "https://unstats.un.org/unsd/snaama";
const FILES = [
  // name, url
  ["Download-GDPcurrent-USD-countries.xlsx", `${API}/2`],
  ["Download-GDPcurrent-USD-regions.xlsx", `${API}/3`],
  ["Download-GDPconstant-USD-countries.xlsx", `${API}/6`],
  ["Download-GDPconstant-USD-regions.xlsx", `${API}/7`],
  ["undata-terms-of-use.html", "https://data.un.org/Host.aspx?Content=UNdataUse"],
  ["un-terms-of-use.html", "https://www.un.org/en/about-us/terms-of-use"],
  ["snaama-home.html", `${S}/`],
  ["snaama-downloads.html", `${S}/Downloads`],
  ["snaama-fiscal-year-notes.html", `${S}/Metadata/Notes`],
  ["snaama-formulas.html", `${S}/Metadata/Formulas`],
  ["snaama-methodology.pdf", `${S}/assets/pdf/methodology.pdf`],
];

const files = [];
for (const [name, url] of FILES) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  let buf = Buffer.from(await res.arrayBuffer());
  // The un.org page embeds a Drupal theme_token; redact it (see PROVENANCE).
  if (name === "un-terms-of-use.html") buf = Buffer.from(buf.toString("utf8").replace(/("theme_token":")[^"]*/g, "$1REDACTED"));
  writeFileSync(`archive/${name}`, buf);
  files.push({ name, url, bytes: buf.length, sha256: createHash("sha256").update(buf).digest("hex") });
  console.log(name, buf.length);
}
const text = readFileSync("archive/snaama-downloads.html", "utf8").replace(/<[^>]*>/g, " ");
const upload = text.match(/Latest Data Upload:\s*([A-Za-z]+ \d{4})/)?.[1];
if (!upload) throw new Error("cannot read 'Latest Data Upload' from the downloads page");
writeFileSync("archive/sources.json", JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), latestDataUpload: upload, files }, null, 2) + "\n");
console.log("latest data upload:", upload);
