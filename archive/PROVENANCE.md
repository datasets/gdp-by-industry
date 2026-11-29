# Provenance

All files were fetched on 2026-11-29 by `scripts/fetch.mjs` with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`, one request at a time. Before any data download, the terms and SNAAMA pages were read with single requests using the same User-Agent; the four workbooks were then downloaded once for inspection and again by fetch.mjs (11 requests), whose copies are archived here. Every request answered HTTP 200. `archive/sources.json` lists the files with sizes and SHA-256 hashes. The SNAAMA downloads page reads "Latest Data Upload: January 2026" (containing data through 2024).

| File | URL | sha256 |
|---|---|---|
| `Download-GDPcurrent-USD-countries.xlsx` | https://unstats.un.org/unsd/amaapi/api/file/2 | `7cd48f2a282539d401bdf6c824e0f0271ff3b9c4648af43ec475da25e3828716` |
| `Download-GDPcurrent-USD-regions.xlsx` | https://unstats.un.org/unsd/amaapi/api/file/3 | `149b3a740c61ef62529264142f5ca4f3c276ef7df1ac4fdc6554a304fad6a853` |
| `Download-GDPconstant-USD-countries.xlsx` | https://unstats.un.org/unsd/amaapi/api/file/6 | `49cae967082bcbef8b2f0e8a02d755a0809405bae82bc9a7cee4b010814d9e5c` |
| `Download-GDPconstant-USD-regions.xlsx` | https://unstats.un.org/unsd/amaapi/api/file/7 | `45a5fd388b8b3179ef8768e4b1dc008549f80b6029701953db7f730a85a126e5` |
| `undata-terms-of-use.html` | https://data.un.org/Host.aspx?Content=UNdataUse | `163fcf2e2adb367237dd75a31878a4889bdedffbcbe18534127f771c07c303b0` |
| `un-terms-of-use.html` | https://www.un.org/en/about-us/terms-of-use | `fbc12490bbd7303cd8667375c1942aeb03b76cde00b76c6ac4c5eeddc3b9bcd8` |
| `snaama-home.html` | https://unstats.un.org/unsd/snaama/ | `d3e3d89aa6ac2bc1775418567d7c52fc08b41eb38ea005f16157a9474fbfed03` |
| `snaama-downloads.html` | https://unstats.un.org/unsd/snaama/Downloads | `93115c2237a858057ccd2508210ab77699dbcc40afcd1c12b7b023570c4d7296` |
| `snaama-fiscal-year-notes.html` | https://unstats.un.org/unsd/snaama/Metadata/Notes | `d623d1d3679463a1702d7aaa8313fd35b401ef981e1112e508896acc6aa26f9b` |
| `snaama-formulas.html` | https://unstats.un.org/unsd/snaama/Metadata/Formulas | `bfc15c5deeccdb6b6b007767cc7f28f8d8042d0def4184eb012e0aba0b085cdf` |
| `snaama-methodology.pdf` | https://unstats.un.org/unsd/snaama/assets/pdf/methodology.pdf | `c6e4236bc95518bc4782d06b76689aa668fc10b1c0c572d12aa41b19a693b2de` |

Notes:

- The four workbooks are UNSD's own keyless download links from https://unstats.un.org/unsd/snaama/Downloads ("The following EXCEL files can be downloaded for free"): files 2 and 3 are "GDP and its breakdown at current prices in US Dollars" (all countries; all regions/subregions), 6 and 7 the same at constant 2020 prices. The server names them in its Content-Disposition header, which we keep as file names.
- `un-terms-of-use.html` embedded a Drupal `theme_token` value in its page settings; it is replaced with `REDACTED` in the archived copy (by fetch.mjs, before hashing). Nothing else is changed.
- Each workbook has one data sheet (columns CountryID or Region/SubregionID, name, IndicatorName, then 1970 ... 2024) and the country workbooks a footnotes sheet (CountryID, Country, Item, Footnote, then 1970 ... 2024 with "X" where the footnote applies). Kept: the nine items Agriculture, hunting, forestry, fishing (ISIC A-B); Mining, Manufacturing, Utilities (ISIC C-E); Manufacturing (ISIC D); Construction (ISIC F); Wholesale, retail trade, restaurants and hotels (ISIC G-H); Transport, storage and communication (ISIC I); Other Activities (ISIC J-P); Total Value Added; Gross Domestic Product (GDP). Left in the archive: the expenditure side (final consumption, capital formation, inventories, exports, imports) and the national-currency and per-capita files, which were not downloaded.
- Area types: codes and names follow UN M49. The 30 regional rows are typed from M49's hierarchy (world; 5 regions; 17 subregions; 7 intermediate regions). Eight country rows are states that no longer exist ("(Former)" in UNSD's names, plus Former Netherlands Antilles).
- Build-time checks (`scripts/build.mjs`, every build): expected header layout and years 1970-2024; 220 country rows and 30 regional rows; no duplicate area-year-activity; every value numeric; no negative total value added or GDP; manufacturing not above mining, manufacturing and utilities, and the six activity groups within 5% of total value added, except the hand-checked source anomalies listed in the README (the build fails on any new case, and on any listed case that disappears). Outside the listed cases the largest gap between the six groups and total value added was 4.05%. Negative activity values (37 at current prices, in Maldives, Marshall Islands, Nauru and Tuvalu) are kept as published.
- World totals: UNSD's world manufacturing total for 1970-2003 is close to the sum of the countries that report manufacturing, which does not include China (no ISIC D series before 2004) or Kiribati before 1979. For example, 2003: world $5,924bn, sum of country rows $5,839bn; 2004 (first year with China): world $7,251bn, sum $7,156bn. So the world manufacturing share has a break in 2004 (15.8% in 2003, 17.3% in 2004). The world total value added does include China throughout. Summing country rows in transition years double counts former states and their successors (1990: sum 3.5% above UNSD's world total value added).
- Shares: `share_of_value_added_pct` is our calculation from the US-dollar values. UNSD computes its own percentage distribution from national-currency values (`snaama-formulas.html`); for an individual country or area, using the same exchange rate for all items preserves the national-currency share, apart from rounding. Regional shares are calculated from aggregated US-dollar values.
- Estimates: UNSD's methodology (`snaama-home.html`, `snaama-methodology.pdf`) says: "If a full set of official data is not reported for a specific country, estimation procedures are employed to obtain estimates for the entire time series." The downloads carry no per-value flag for estimates; UNSD's footnotes (kept in `data/notes.csv`) describe coverage and valuation, not estimation.

## Licence and terms (read before the data download)

Order of reading on 2026-11-29: the SNAAMA home and downloads pages, the UNdata Terms and Conditions of Use, UNSD's website terms page (a JavaScript app with no readable text to a script) and the general UN website terms; then the four workbooks.

UNdata (data.un.org) is UNSD's data portal and carries the National Accounts Main Aggregates Database among its datamarts. Its Terms and Conditions of Use (`undata-terms-of-use.html`, https://data.un.org/Host.aspx?Content=UNdataUse), quoted verbatim:

> Terms of Use
>
> All data and metadata provided on UNdata's website are available free of charge and may be copied freely, duplicated and further distributed provided that UNdata is cited as the reference.

and, from the same page:

> The data and metadata presented on UNdata are supplied as contained in the source database without any addition, subtraction, amendment, or modification by the United Nations Statistics Division.

The SNAAMA pages on unstats.un.org link to the general UN website terms (`un-terms-of-use.html`), which grant permission to download and copy material "for the User's personal, non-commercial use, without any right to resell or redistribute them or to compile or create derivative works therefrom, subject to the terms and conditions outlined below, and also subject to more specific restrictions that may apply to specific Material within this Site". Neither page contains a clause on automated or scripted download.

Our reading: UNSD's specific terms for its statistical data (UNdata's, covering the same database) permit free copying and redistribution with citation, and govern this material over the site-wide default, as with the UN Population Division's datasets already in the Commons (`international-migrant-stock`, `world-population-prospects`), where the dataset-specific open terms were read as overriding the general UN website terms. The underlying values are statistical facts. UNdata's terms name no standard licence; we label the package `CC-BY-4.0` as the closest standard licence to "copied freely, duplicated and further distributed provided that UNdata is cited", as the Commons does for other attribution-only terms (NSIDC in `sea-ice-extent`, Eurostat in `eu-convergence-gdp-population`). A fact checker should confirm this reading; if it is not accepted, the dataset should go to Rufus rather than be published.

Credit: United Nations Statistics Division, National Accounts Main Aggregates Database, via UNdata. Changes: reshaped to tidy tables, labels and area types added, expenditure components left out, shares of total value added computed, footnotes compacted to year ranges. This is not a UN product and the UN has not endorsed it.
