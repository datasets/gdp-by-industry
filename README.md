What each economy produces, by industry: gross value added in agriculture, mining and utilities, manufacturing, construction, trade, transport and other activities, with total value added and GDP, for 212 countries and areas, 8 former states and 30 UN regions, every year from 1970 to 2024. Values are in current US dollars, with each industry's share of total value added, and separately at constant 2020 prices. The source is the UN Statistics Division's National Accounts Main Aggregates Database (December 2025 release, data uploaded January 2026), which combines the national accounts countries report to the UN with UNSD's own estimates where they do not.

**Part reported, part estimated.** UNSD fills gaps in what countries report: "If a full set of official data is not reported for a specific country, estimation procedures are employed to obtain estimates for the entire time series." The download does not mark which values are estimates; UNSD's per-country metadata on its website describes the sources and methods. Dollar values use market exchange rates, which UNSD warns may not make levels fully comparable between countries.

## What stands out

Manufacturing made up 26.0% of the world's value added in 1970 and 15.7% in 2024, measured in current US dollars in UNSD's world totals. The 1970 world figure leaves out China, whose manufacturing UNSD reports separately only from 2004. Outside China the fall is steeper: from 26.7% of value added in 1970 to 13.7% in 2024.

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
- `share_of_value_added_pct`: our calculation, not UNSD's: the activity's value divided by total value added for the same area and year, times 100 (3 decimals). It is 100 for total value added and empty for GDP. Because UNSD converts every item for an area and year at one exchange rate, the share is the same as in national currency.

`data/gdp-by-industry-constant.csv`: the same rows at constant 2020 prices in US dollars, in `value_usd_2020_prices` (114,731 rows). Use it for real growth within one area. No shares are given: at constant prices the activities need not add up to the total.

`data/notes.csv`: UNSD's footnotes for the activities and totals, one row per area, activity, series (`current` or `constant`) and note, with the `years` it applies to as ranges, e.g. "1970-2014" (2,638 rows). Most say how a country's coverage differs from the ISIC groups (for example "Includes Taxes less subsidies on production and imports" for China, or "FISIM has not been allocated to intermediate consumption by economic activity"); a few give the SNA edition or valuation basis.

Total value added plus taxes less subsidies on products equals GDP. Within each country and year, the six activity groups (agriculture, mining, manufacturing and utilities, construction, trade, transport, other) add up to total value added within 4.1%, except in the listed cases below. Manufacturing is part of mining, manufacturing and utilities: do not add it to the six.

## Caveats

- **Breaks in coverage.** UNSD gives China's manufacturing separately only from 2004 (and Kiribati's only from 1979); the world, Asian and Eastern Asian manufacturing totals before then leave them out, so the world manufacturing share jumps from 15.8% in 2003 to 17.3% in 2004. Mining, manufacturing and utilities together include China throughout.
- **Valuation differs by country.** Most countries value industries at basic prices. China's industries include taxes less subsidies on production and imports, and its total value added "Refers to Gross Domestic Product"; a few countries use producers' prices or factor cost. Check `notes.csv` before comparing industries between countries.
- **Former states and successors overlap.** In transition years UNSD lists both, e.g. the USSR and its successors in 1990, Sudan (Former) and Sudan and South Sudan in 2008-2010, Ethiopia (Former) and Ethiopia and Eritrea in 1990-1993, the Netherlands Antilles and Curaçao in 2005-2012. Summing countries in those years double counts; use the regional rows instead. Tanzania appears as two areas, "U.R. of Tanzania: Mainland" and Zanzibar (from 1990).
- **Source anomalies, kept as published.** The build checks every country-year and stops on any new case; these are the hand-checked exceptions in the January 2026 upload:

  | Check | Area and years |
  |---|---|
  | Manufacturing above mining, manufacturing and utilities, which contains it | Cabo Verde 1970-1983; Cook Islands 2022-2023; Marshall Islands 1970-1992; Nauru 2004-2006; Somalia 1987; Sudan 2010; Timor-Leste 2024; Tuvalu 2000, 2006-2007, 2009-2014, 2021-2024 |
  | The six activity groups differ from total value added by more than 5% | Italy 1994 (other activities halve that year, -20.6%); Mexico 1970-1992 (+8.7% to +25.0%) and 2024 (-7.8%) |
  | Negative value added in an activity | 37 values in Maldives, Marshall Islands, Nauru and Tuvalu |

- Missing values have no row. Macao, Monaco and Sint Maarten have no agriculture series; North Korea has no trade or transport values before 2019.
- UNSD revises the whole series each December; do not mix these values with other releases.

## Source and licence

United Nations Statistics Division, National Accounts Main Aggregates Database (SNAAMA), "GDP and its breakdown at current prices in US Dollars" and "GDP and its breakdown at constant 2020 prices in US Dollars", all countries and all regions/subregions, from https://unstats.un.org/unsd/snaama/Downloads (latest data upload January 2026; retrieved 2026-11-29). Methodology: https://unstats.un.org/unsd/snaama/ and https://unstats.un.org/unsd/snaama/assets/pdf/methodology.pdf.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/, as the closest standard licence to UNSD's terms. UNdata's Terms and Conditions of Use (https://data.un.org/Host.aspx?Content=UNdataUse), UNSD's statement for its statistical databases: "All data and metadata provided on UNdata's website are available free of charge and may be copied freely, duplicated and further distributed provided that UNdata is cited as the reference." Credit: United Nations Statistics Division, National Accounts Main Aggregates Database, via UNdata. Changes: reshaped to tidy tables, labels and area types added, expenditure components left out, shares of total value added computed. This is not a UN product and the UN has not endorsed it. `archive/PROVENANCE.md` explains the reading of the terms.

This is a frozen snapshot of the January 2026 upload (UNSD's December 2025 release), taken 2026-11-29. UNSD updates the database each December, so the next release, with data for 2025, is due in December 2026. `scripts/fetch.mjs` downloads the source files into `archive/` (listed with their hashes in `archive/sources.json`) and `scripts/build.mjs` rebuilds the three CSVs from them.
