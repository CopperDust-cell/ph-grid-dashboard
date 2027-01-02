# Philippine Grid Dashboard

**Website:** https://copperdust-cell.github.io/ph-grid-dashboard/

A dark, map-first dashboard of the Luzon, Visayas and Mindanao power grids: estimated demand hour by hour, supply outlook, power plants by energy type, off-grid islands and microgrids, planned projects and their sites, transmission lines, undersea cables, and the companies behind them. “Brownouts near you” lists outage notices by town and utility, read live from [Beacon](https://github.com/jmrec/beacon) by Juan Miguel Recondo.

Designed by Aldrich Fenix with Juan Miguel Recondo and assisted by Claude.

> This is an independent project. It is not a publication of DOE, NGCP or IEMOP, and nothing on it is a live meter reading.

## Run it

It is a static site with no build step. It needs an internet connection, because D3 loads from a CDN, and a web server, because browsers block data files on pages opened by double-clicking.

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Publish it with GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

After a minute or two, this repository's page appears at https://copperdust-cell.github.io/ph-grid-dashboard/. A fork gets its own address in the same form.

## What is in here

| Path | What it does |
|---|---|
| `index.html` | The page |
| `css/styles.css` | All styles |
| `js/app.js` | Derived tables, charts and controls |
| `js/map.js` | The map: the sea chart, compass and names, with zooming and tapping |
| `js/poster.js` | The frame around the map: its title, the type list, the islands with their own power and the undersea links |
| `js/explore.js` | Search, the details card, the target-year slider and the section bar |
| `js/signals.js` | Carbon output, grid frequency and power imports, with one live request to PSA’s OpenSTAT API |
| `js/avail.js` | Plant availability: a map and list of units NGCP or DOE named as out, on maintenance or on reduced output |
| `js/hazard.js` | Typhoon replay, active faults and volcanoes over the mapped grid |
| `js/respond.js` | “When disaster hits the power”: how the grid, electric companies and homes prepare, respond and recover, with a source for every step |
| `js/area.js` | Your province: views for LGU planners, developers, businesses and investors |
| `js/use.js` | Power used each year, 1980 to 2026, from DOE and US EIA figures, with estimates for 1980 and 2026 |
| `js/future.js` | How much power will we need? An estimate to 2040, and when building would have to start |
| `js/kuryente.js`, `css/kuryente.css` | The street of power poles, the kontador and the breaker panel |
| `js/co2.js` | CO₂ from coal and gas plants each year since 1990 |
| `js/wall.js` | Headline figures, the flick-through panel, and the strip of short notes |
| `js/brownout.js` | “Brownouts near you”: outage notices by town, read live from Beacon. Adapted from Beacon, MIT |
| `js/prices.js` | Electricity prices by province: estimates for each year since 2024, from PSA’s and DOE’s rates for each utility |
| `js/why.js` | “Why is this dashboard important to the common people?”: messages from the two developers |
| `js/weather.js` | Live wind and cloud on the map, from Open-Meteo |
| `js/friendly.js` | The plain answer at the top, the “What do you want to know?” menu and the button back to it, word explanations, help, larger text, the darker and lighter looks, and the folding groups |
| `js/kultura.js` | The Filipino greeting and answer, everyday comparisons, and the weave pattern for each island group |
| `js/chat.js` | “Ask about this page”: looks answers up in the page’s data, without AI |
| `js/dash.js` | Loads the data files and redraws the page |
| `js/geo.js` | Island outlines |
| `data/datasets.json` | Every data file, with its title, description and source link |
| `data/*.json` | The data, one row per line |
| `data/sites/` | Planned project sites, split into three files |
| `data/outages/` | Town shapes and the utility that serves each town. No outage notices are saved |
| `data/routes/` | Mapped power line routes, one file per island group |
| `scripts/project_sites.py` | Project, plant and company lists, edited by hand |
| `scripts/site_updates.json` | Later corrections to those lists, with sources |
| `scripts/offgrid_lists.py` | Off-grid islands, their plants and microgrids, edited by hand |
| `scripts/build_sites.py` | Turns those lists into `data/sites/`, `stations.json`, `infra.json` and the off-grid files |
| `scripts/build_outage_areas.py` | Builds `data/outages/` from Beacon and an open set of town boundaries |
| `scripts/build_prices.py` | Builds `data/prices.json` and `data/price_areas.json` from PSA’s price table and census |
| `scripts/update_home_rates.py` | Updates `data/home_rates.json` and `data/rates_info.json` from DOE’s monthly sheet |
| `licenses/` | Licences of the two projects that the brownout map builds on |
| `scripts/build_hazards.py` | Builds the hazard and province files from three open downloads |
| `scripts/add_updates.py` | Checks and adds new DOE and NGCP outlooks and plant availability reports |
| `scripts/build_day_pattern.py` | Turns NGCP's hourly demand file into `data/day_pattern.json`, `data/day_fit.json` and `data/demand_year.json` |
| `scripts/build_transmission.py` | Turns an OpenStreetMap extract into `data/routes/` and `data/substations.json` |
| `scripts/check_data.py` | Checks totals against DOE's printed figures |

After changing a script or the styles, change the `?v=` tag on its line in `index.html`, so browsers fetch the new file.

## Update the data

A scheduled Claude task looks for new DOE weekly outlooks, NGCP daily outlooks, plant availability reports and DOE’s monthly electricity rates each morning around 8:19 AM Manila time and commits what it finds. Most mornings only the "last checked" time changes.

- **New plant availability report by hand:** add it under `units` (one unit) or `totals` (a Visayas alert day) in the same file as below, and run the same script.
- **New DOE or NGCP outlook by hand:** put the figures in a file in the form shown at the top of `scripts/add_updates.py`, then run `python scripts/add_updates.py updates.json`. It checks each row, skips ones already saved, and adds the rest to `data/doe_weeks.json` and `data/readings.json`. The page uses the newest `week_start`. Readings typed into the page itself are saved in that browser only.
- **Projects or plants:** edit `scripts/project_sites.py`, `scripts/site_updates.json` (later corrections) or `scripts/offgrid_lists.py`, then run:

  ```bash
  pip install -r scripts/requirements.txt
  python scripts/build_sites.py
  ```

  Then run `scripts/build_hazards.py`, which measures every site against the hazard layers. Its first lines say which three files to download.

- **After any change:** run `python scripts/check_data.py`.

## How the hourly estimate works

The page shows estimated demand for the current time in Manila. It is not a meter reading.

1. **The shape of the day** comes from NGCP's *Hourly Demand per Grid* file. `scripts/build_day_pattern.py` takes the newest three years, 2023 to 2025, and works out the usual demand at each hour for every month, separately for weekdays, Saturdays, and Sundays or holidays.
2. **The size** comes from DOE's weekly outlook. The shape is scaled so that its afternoon and evening highs match DOE's for each grid.
3. The page draws a straight line between hours to fill in every 5 minutes.

To test it, a pattern built from 2023 and 2024 was compared with every hour of 361 days in 2025. It was off by 2.9% on average, and by 5.5% or less on nine days in ten. That test used each week's true highs. DOE's outlook is a forecast, so expect the page to be off by more, perhaps 5 to 10%.

When NGCP adds a newer year, download the Excel file from https://www.ngcp.ph/operations and run:

```bash
pip install -r scripts/requirements.txt
python scripts/build_day_pattern.py "Hourly Demand per Grid.xlsx"
```

## The past-day replay is off by default

The page can also replay past days from IEMOP's 5-minute dispatch schedules. IEMOP's terms ask for written consent before its data is adopted, modified or reproduced, so that file is not in this repository, and the estimate above doesn't use IEMOP data.

If you have permission, save the file as `data/market/rtd.json` and the replay switches on by itself. It has one row per day and 5-minute slot, with `day`, `slot` (0 to 287), `luz`, `vis`, `min`, `total`, `gen`, `cut`, `gen_*`, `cut_*`, `luz_to_vis` and `min_to_vis` in MW.

`data/market/` is in `.gitignore`. When the file is absent, the browser console shows one harmless 404 message.

## Known limits

- The hourly estimate doesn't know about storms, brownouts or holidays declared for one year only.
- Capacity totals, and Luzon plants of 40 MW or more on the map, follow DOE's list at 30 September 2026. Smaller plants, and Visayas and Mindanao, mostly follow a public copy of DOE's 2024 list. They were kept only where they fit DOE's September 2026 totals by type, so an owner or a small plant may have changed since.
- The map covers 97% of DOE's existing MW in Luzon, 90% in Visayas and 96% in Mindanao. The biggest gap is about 350 MW of newer solar in Visayas. Power Barge 103 and five small Luzon diesel plants are left out because they couldn't be confirmed.
- Off-grid plants are not a full list. They cover about 40% of DOE's off-grid MW in Luzon, and about half in Visayas and Mindanao. The off-grid totals are DOE's own.
- Committed and indicative projects come from lists with different dates, so a project can be in both. Don't add the two together.
- The split of committed solar, wind, hydro and biomass between Luzon and Visayas was worked out from DOE's July 2026 Luzon list, and could be off by a few hundred MW.
- Mapped sites cover 85% of committed MW in Luzon, 56% in Visayas and 52% in Mindanao. The Luzon share leaves out the first 600 MW of Terra Solar, which now counts as an existing plant. For indicative projects it is 83%, 91% and 90%.
- Site positions are approximate: most are placed by town, and offshore wind farms by hand.
- The future demand section is this page's own projection of past growth, not a DOE forecast. Tested on past years, its 10-year estimates were 3 to 13% too low.
- The hazard layers show what is near a fault, a volcano or a past typhoon's path. They don't predict damage, and floods, landslides and storm surge aren't included.
- The disaster response section puts official rules and advice in this page's own words. It is not a warning service or a manual for crews. International guidance may not be required in the Philippines. Follow your local government, PAGASA and PHIVOLCS first.
- Yearly power use is DOE's for 1991 to 2025. The 1980s are US government figures and could be off by up to about 8%. 1980 and 2026 are this page's estimates.
- Plant availability shows only units named in public notices, with the date of the last report. It is not live status.
- CO₂ from coal and gas plants is estimated from power made, not measured. Every year uses open data or Philippine government figures, but the likely range uses IPCC's guidelines, which have no open licence. See [DATA_SOURCES.md](DATA_SOURCES.md) for each step.
- Power line routes and substations are from OpenStreetMap as of April 2019, so newer ones are missing. 49 of the 115 listed NGCP lines have no mapped route and are drawn straight and dashed.
- 69 kV and local utility lines are mostly missing: no public official source with exact positions was found, and only 55 km of 69 kV line is mapped in the copy used.
- Watts per person divide estimated demand by PSA's 2024 census. The census also counts people on off-grid islands, so the figure is slightly low.
- Parent company groups, and operators in Visayas and Mindanao, were matched by hand.

## License

The code is under the [MIT License](LICENSE): the page, styles, scripts and the code that draws the map.

The data is not. Files in `data/`, the map outline in `js/geo.js`, and the plant and project lists in `scripts/` keep the terms of the people who published them, such as DOE, NGCP, IEMOP and OpenStreetMap. See [DATA_SOURCES.md](DATA_SOURCES.md) for where each file comes from and which licenses apply.
