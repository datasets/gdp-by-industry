# Fact check: gdp-by-industry

Claim (README "What stands out"): in UNSD's National Accounts Main Aggregates Database (January 2026 upload), world aggregate (area_code 1), current US dollars, manufacturing (ISIC D) was 26.0% of total value added in 1970 and 15.7% in 2024. The 1970 world figure leaves out China, whose manufacturing UNSD reports only from 2004. Excluding China from both manufacturing and total value added, the share fell from 26.7% (1970) to 13.7% (2024). README also uses: the 2003 to 2004 jump (15.8% to 17.3%); 212 countries and areas, 8 former states, 30 regions; 1970-2024; row counts 114,731 / 114,731 / 2,638; Kiribati without manufacturing before 1979. PACK.md also uses: world value added $3.29tn (1970) and $106.6tn (2024); world manufacturing $0.85tn and $16.70tn; mining, manufacturing and utilities 30.9% to 21.2%; agriculture 9.4% to 4.3%; other activities 31.5% to 44.5%; China $4.69tn and US $2.88tn manufacturing in 2024 (China 28.1% of world; China above US from 2010; manufacturing 25.0% of China's value added, 9.9% of the US's).

`share_of_value_added_pct` is our calculation (value / total value added x 100), so check it against `value_usd` too.

Recompute (run in the dataset root):

```sh
node -e 'const R=(f)=>require("fs").readFileSync(f,"utf8").trim().split("\n").slice(1).map(l=>{const f=[];let c="",q=false;for(const ch of l){if(ch==`"`)q=!q;else if(ch==","&&!q){f.push(c);c=""}else c+=ch}f.push(c);return f});const L=R("data/gdp-by-industry.csv").map(f=>({c:+f[0],t:f[2],y:+f[3],a:f[4],v:+f[7],p:f[8]===""?null:+f[8]}));const K=new Map(L.map(r=>[r.c+"|"+r.y+"|"+r.a,r]));const g=(c,y,a)=>K.get(c+"|"+y+"|"+a);const sh=(c,y,a)=>g(c,y,a).p;const exCN=y=>+((g(1,y,"manufacturing").v-(g(156,y,"manufacturing")?.v||0))/(g(1,y,"total_value_added").v-g(156,y,"total_value_added").v)*100).toFixed(3);const noD=y=>L.filter(r=>(r.t=="country"||r.t=="former_country")&&r.y==y&&r.a=="total_value_added"&&!g(r.c,y,"manufacturing")).map(r=>r.c);const tn=x=>+(x/1e12).toFixed(3);console.log(JSON.stringify({worldMfgShare:[sh(1,1970,"manufacturing"),sh(1,2024,"manufacturing")],worldMfgShare2003_2004:[sh(1,2003,"manufacturing"),sh(1,2004,"manufacturing")],exChinaMfgShare:[exCN(1970),exCN(2024)],countriesWithValueAddedButNoManufacturing:{1970:noD(1970),2003:noD(2003),2004:noD(2004),2024:noD(2024)},firstChinaMfgYear:Math.min(...L.filter(r=>r.c==156&&r.a=="manufacturing").map(r=>r.y)),worldTVAtn:[tn(g(1,1970,"total_value_added").v),tn(g(1,2024,"total_value_added").v)],worldMfgTn:[tn(g(1,1970,"manufacturing").v),tn(g(1,2024,"manufacturing").v)],worldCEshare:[sh(1,1970,"mining_manufacturing_utilities"),sh(1,2024,"mining_manufacturing_utilities")],worldAgShare:[sh(1,1970,"agriculture"),sh(1,2024,"agriculture")],worldOtherShare:[sh(1,1970,"other_activities"),sh(1,2024,"other_activities")],china2024MfgTn:tn(g(156,2024,"manufacturing").v),us2024MfgTn:tn(g(840,2024,"manufacturing").v),chinaShareOfWorldMfg2024:+(g(156,2024,"manufacturing").v/g(1,2024,"manufacturing").v*100).toFixed(2),firstYearChinaMfgAboveUS:L.filter(r=>r.c==156&&r.a=="manufacturing"&&r.v>g(840,r.y,"manufacturing").v).map(r=>r.y)[0],mfgShare2024:{China:sh(156,2024,"manufacturing"),US:sh(840,2024,"manufacturing")},rows:{current:L.length,constant:R("data/gdp-by-industry-constant.csv").length,notes:R("data/notes.csv").length},areas:Object.fromEntries(["country","former_country","world","region","subregion","intermediate_region"].map(t=>[t,new Set(L.filter(r=>r.t==t).map(r=>r.c)).size])),years:[Math.min(...L.map(r=>r.y)),Math.max(...L.map(r=>r.y))]}))'
```

Output:

```
{"worldMfgShare":[25.958,15.666],"worldMfgShare2003_2004":[15.842,17.261],"exChinaMfgShare":[26.709,13.676],"countriesWithValueAddedButNoManufacturing":{"1970":[156,296],"2003":[156],"2004":[],"2024":[]},"firstChinaMfgYear":2004,"worldTVAtn":[3.293,106.6],"worldMfgTn":[0.855,16.7],"worldCEshare":[30.862,21.151],"worldAgShare":[9.422,4.258],"worldOtherShare":[31.502,44.456],"china2024MfgTn":4.685,"us2024MfgTn":2.881,"chinaShareOfWorldMfg2024":28.06,"firstYearChinaMfgAboveUS":2010,"mfgShare2024":{"China":24.997,"US":9.862},"rows":{"current":114731,"constant":114731,"notes":2638},"areas":{"country":212,"former_country":8,"world":1,"region":5,"subregion":17,"intermediate_region":7},"years":[1970,2024]}
```

Things to check:

- The World (code 1) "Manufacturing (ISIC D)" and "Total Value Added" values for 1970 and 2024 against `archive/Download-GDPcurrent-USD-regions.xlsx`, and China's (156) series against `archive/Download-GDPcurrent-USD-countries.xlsx` (no manufacturing values before 2004).
- That UNSD's world manufacturing total before 2004 omits China (world D is close to the sum of the countries that report D, e.g. 2003: world $5,924bn vs country sum $5,839bn without China; see PROVENANCE).
- China's values include taxes less subsidies on production and imports and its total value added "Refers to Gross Domestic Product" (`data/notes.csv`), so the China vs US comparison in PACK.md is not on the same valuation basis; PACK.md says so.
- The licence quote against https://data.un.org/Host.aspx?Content=UNdataUse and the reading in `archive/PROVENANCE.md`.
- `node scripts/build.mjs` reruns with its checks passing and reproduces the three CSVs byte for byte.

Kiribati (296) lacks manufacturing for 1970-1978:

```sh
grep -c '^296,Kiribati,country,19[0-9][0-9],manufacturing' data/gdp-by-industry.csv; grep '^296,Kiribati,country,[0-9]*,manufacturing' data/gdp-by-industry.csv | head -1 | cut -d, -f4
```
