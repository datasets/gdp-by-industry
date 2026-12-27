Agriculture's share of world output has more than halved since 1970, from 9.4% to 4.3%. In the world outside China, manufacturing fell from 27% of output to 14%, and agriculture from 8.7% to 3.6%. Annual GDP and industry value added in current US dollars and constant 2020 prices, plus industry shares, from UN National Accounts Main Aggregates. Covers 1970–2024 with varying coverage; combines national reports and UNSD estimates.

## Coverage and sources

What each economy produces, by industry: gross value added in agriculture, mining and utilities, manufacturing, construction, trade, transport and other activities, with total value added and GDP, for 212 countries and areas, 8 former states and 30 UN regions, with annual observations spanning 1970–2024; coverage varies by area and activity. Values are in current US dollars, with each industry's share of total value added, and separately at constant 2020 prices. The source is the UN Statistics Division's National Accounts Main Aggregates Database (January 2026 upload, containing data through 2024), which combines the national accounts countries report to the UN with UNSD's own estimates where they do not.

**Part reported, part estimated.** UNSD fills gaps in what countries report: "If a full set of official data is not reported for a specific country, estimation procedures are employed to obtain estimates for the entire time series." The download does not mark which values are estimates; UNSD's per-country metadata on its website describes the sources and methods. Dollar values are converted generally at market exchange rates, with official, UN operational or price-adjusted rates used where appropriate; UNSD warns that such conversions may not make levels fully comparable between countries.

## What stands out

Excluding China and Kiribati from both years, manufacturing's share of world value added fell from 26.7% in 1970 to 13.7% in 2024, measured in current US dollars. On the same basis agriculture's share fell from 8.7% to 3.6%; with China included it fell from 9.4% to 4.3%. UNSD's own world total can't be compared across 2004: before then its world manufacturing figure leaves out China, whose manufacturing UNSD reports separately only from 2004 (and Kiribati before 1979), while its world total value added includes both. That mismatch puts the published share at 26.0% in 1970 and 15.7% in 2024, and makes it jump from 15.8% in 2003 to 17.3% in 2004 when China enters. Subtracting both countries' manufacturing and total value added from the world totals in both years compares the same set of economies.

## Data

`data/gdp-by-industry.csv`: one row per area, year and activity, current US dollars (114,731 rows).

- `area_code`: UN M49 numeric code, as UNSD uses it (840 = United States, 156 = China, 1 = World).
- `area`: UNSD's name, e.g. "China, Hong Kong SAR", "USSR (Former)".
- `area_type`: `country` (country or area), `former_country` (a state that no longer exists: Czechoslovakia, Ethiopia (Former), the Netherlands Antilles, Sudan (Former), the USSR, the two former Yemens and Yugoslavia), `world`, `region` (Africa, Americas, Asia, Europe, Oceania), `subregion` (M49 subregions such as Eastern Asia, Sub-Saharan Africa or Latin America and the Caribbean) or `intermediate_region` (such as Eastern Africa or the Caribbean). Regions overlap and nest: filter to one type before adding up.
- `year`: 1970-2024. Most countries report calendar years; UNSD's fiscal-year exceptions (India, Australia, Egypt, Pakistan and others) are listed in `archive/snaama-fiscal-year-notes.html`.
- `activity`: `agriculture`, `mining_manufacturing_utilities`, `manufacturing` (part of the previous one), `construction`, `trade_restaurants_hotels`, `transport_storage_communication`, `other_activities`, `total_value_added` or `gdp`.
- `isic_rev3`: the ISIC Rev.3 sections UNSD uses for the activity: A-B, C-E, D, F, G-H, I, J-P; empty for the totals.
- `activity_label`: a readable label.
- `value_usd`: gross value added (or GDP) in current US dollars, rounded to the dollar.
- `share_of_value_added_pct`: our calculation, not UNSD's: the activity's value divided by total value added for the same area and year, times 100 (3 decimals). It is 100 for total value added and empty for GDP. For an individual country or area, using the same exchange rate for all items preserves the national-currency share, apart from rounding. Regional shares are calculated from aggregated US-dollar values.

`data/gdp-by-industry-constant.csv`: the same rows at constant 2020 prices in US dollars, in `value_usd_2020_prices` (114,731 rows). Use it for real growth within one area. No shares are given: at constant prices the activities need not add up to the total.

`data/notes.csv`: UNSD's footnotes for the activities and totals, one row per area, activity, series (`current` or `constant`) and note, with the `years` it applies to as ranges, e.g. "1970-2014" (2,638 rows). Most say how a country's coverage differs from the ISIC groups (for example "Includes Taxes less subsidies on production and imports" for China, or "FISIM has not been allocated to intermediate consumption by economic activity"); a few give the SNA edition or valuation basis.

For value added measured at basic prices, adding taxes less subsidies on products gives GDP. Some source series use other valuation bases; China's total value added already refers to GDP. In the current-price table, among rows classified as `country` with all six activity groups present, their sum differs from total value added by at most 4.1%, except for the cases below. The six groups are agriculture; mining, manufacturing and utilities; construction; trade; transport; and other activities. Manufacturing is contained within mining, manufacturing and utilities and must not be added again.

## Caveats

- **Breaks in manufacturing coverage.** China's separate manufacturing series starts in 2004 and Kiribati's in 1979. The published world manufacturing total omits their manufacturing before those dates; China's omission also affects Asia and Eastern Asia. The world manufacturing share rises from 15.8% in 2003 to 17.3% in 2004 across this coverage break. Mining, manufacturing and utilities together include China throughout.
- **Valuation differs by country.** Most countries value industries at basic prices. China's industries include taxes less subsidies on production and imports, and its total value added "Refers to Gross Domestic Product"; a few countries use producers' prices or factor cost. Check `notes.csv` before comparing industries between countries.
- **Former states and successors overlap.** In transition years UNSD lists both, e.g. the USSR and its successors in 1990, Sudan (Former) and Sudan and South Sudan in 2008-2010, Ethiopia (Former) and Ethiopia and Eritrea in 1990-1993, the Netherlands Antilles and Curaçao in 2005-2012. Summing countries in those years double counts; use the regional rows instead. Tanzania appears as two areas, "U.R. of Tanzania: Mainland" and Zanzibar (from 1990).
- **Source anomalies, kept as published.** The table below covers current-price country observations in the January 2026 upload. The build rejects unlisted cases of manufacturing exceeding mining, manufacturing and utilities, and unlisted discrepancies above 5% between the six groups and total value added where all six groups are present. Negative activity values are retained and counted. These checks do not cover constant-price series or regional and former-country rows.

  | Check | Area and years |
  |---|---|
  | Manufacturing above mining, manufacturing and utilities, which contains it | Cabo Verde 1970-1983; Cook Islands 2022-2023; Marshall Islands 1970-1992; Nauru 2004-2006; Somalia 1987; Sudan 2010; Timor-Leste 2024; Tuvalu 2000, 2006-2007, 2009-2014, 2021-2024 |
  | The six activity groups differ from total value added by more than 5% | Italy 1994 (other activities halve that year, -20.6%); Mexico 1970-1992 (+8.7% to +25.0%) and 2024 (-7.8%) |
  | Negative value added in an activity, current prices | 37 values in Maldives, Marshall Islands, Nauru and Tuvalu |

- Missing values have no row. Macao, Monaco and Sint Maarten have no agriculture series; North Korea has no trade or transport values before 2019.
- UNSD revises the whole series each December; do not mix these values with other releases.

## Source and licence

United Nations Statistics Division, National Accounts Main Aggregates Database (SNAAMA), "GDP and its breakdown at current prices in US Dollars" and "GDP and its breakdown at constant 2020 prices in US Dollars", all countries and all regions/subregions, from https://unstats.un.org/unsd/snaama/Downloads (latest data upload January 2026; retrieved 2026-11-29). Methodology: https://unstats.un.org/unsd/snaama/ and https://unstats.un.org/unsd/snaama/assets/pdf/methodology.pdf.

Licence label: CC-BY-4.0 (https://creativecommons.org/licenses/by/4.0/), our closest standard-label approximation to the source terms, not a licence expressly named by UNSD. Our reading is that UNdata's data-specific permission to copy and redistribute with attribution applies to this database; the general UN website terms are more restrictive. See `archive/PROVENANCE.md` for the quoted terms and our reasoning. UNdata's Terms and Conditions of Use (https://data.un.org/Host.aspx?Content=UNdataUse), UNSD's statement for its statistical databases: "All data and metadata provided on UNdata's website are available free of charge and may be copied freely, duplicated and further distributed provided that UNdata is cited as the reference." Credit: United Nations Statistics Division, National Accounts Main Aggregates Database, via UNdata. Changes: reshaped to tidy tables, labels and area types added, expenditure components left out, shares of total value added computed. This is not a UN product and the UN has not endorsed it. `archive/PROVENANCE.md` explains the reading of the terms.

This is a frozen snapshot of the January 2026 upload, containing data through 2024, retrieved on 2026-11-29. UNSD states that it updates the database each December, so the next annual update is expected in December 2026; its publication date and coverage are not confirmed by the archived material. `scripts/fetch.mjs` downloads the source files into `archive/` (listed with their hashes in `archive/sources.json`) and `scripts/build.mjs` rebuilds the three CSVs from them.
