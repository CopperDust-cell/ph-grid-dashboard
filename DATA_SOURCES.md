# Data sources

The MIT License in this repository covers the code only, not the data below.

Every file is listed below with its source. The same list, with links, is in `data/datasets.json`.

## Open data that needs credit

| Source | Used in | License |
|---|---|---|
| [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | `data/lines.json`, `data/routes/`, `data/substations.json` | ODbL 1.0. Credit is required, and changed versions of these files must stay under ODbL. The routes and substations came through [OpenGridMap](https://github.com/OpenGridMap/transnet-models), April 2019. |
| [WRI Global Power Plant Database](https://github.com/wri/global-power-plant-database) | some positions in `data/stations.json` | CC BY 4.0 |
| [GeoNames](https://www.geonames.org/) | town positions in `data/sites/` and `data/stations.json` | CC BY 4.0 |
| [World Bank](https://data.worldbank.org/indicator/EG.ELC.COAL.ZS?locations=PH), from IEA | coal and gas shares for 1990 to 2002 in `data/co2_history.json` | CC BY 4.0 |
| [Ember](https://ember-energy.org/data/monthly-electricity-data/) | the 2026 row in `data/co2_history.json` | CC BY 4.0 |
| [Global Carbon Project](https://zenodo.org/records/7215364/latest), fossil CO₂ dataset by Robbie Andrew and Glen Peters, through [Our World in Data](https://github.com/owid/co2-data) | the comparison under "How is this worked out?" in the CO₂ history. No file here holds its data. | CC BY 4.0 |
| [Natural Earth](https://www.naturalearthdata.com/) | `js/geo.js`, outlines in `data/provinces.json` | Public domain |
| [World Bank](https://data.worldbank.org/indicator/SP.POP.TOTL?locations=PH), population, through [DataHub's copy](https://github.com/datasets/population) | `people` in `data/energy_use.json` | CC BY 4.0 |
| [Philippine Statistics Authority](https://psa.gov.ph/system/files/enrad/Table%205.7%20Rates%20of%20Electricity%20by%20Region%2C%202016%20to%202024.xlsx), Table 5.7, Rates of Electricity by Region, 2016 to 2024, in the [Compendium of Philippine Environment Statistics](https://psa.gov.ph/content/number-registered-electric-vehicles-reached-27767-2025), from the Department of Energy | `data/prices.json` | [CC BY 4.0](https://psa.gov.ph/terms-of-use). Changes: shortened names added, figures rounded to centavos |
| [Philippine Statistics Authority, 2020 Census](https://data.humdata.org/dataset/popn-single-year-age-sex-and-barangay-census-2020), through HDX and [PlaceCheck's copy](https://github.com/iyanski/placecheck) | the people in `data/price_areas.json` | CC BY |
| Department of Energy, [monthly electricity rates](https://doe.gov.ph/data-and-prices/electricity) of each utility | `data/home_rates.json`, `data/rates_info.json` | DOE's page says its content is in the public domain unless stated otherwise. Changes: averaged by year |
| [US Energy Information Administration](https://www.eia.gov/Outlooks/Aeo/assumptions/pdf/EMM_Assumptions.pdf), Assumptions to the Annual Energy Outlook 2026 | `data/build_times.json` | US government work, public domain |
| [World Bank, Stronger Power](https://openknowledge.worldbank.org/handle/10986/31910), by Nicolas and others (2019) | steps marked `wb` in `data/response_steps.json` | CC BY 3.0 IGO. Changes: shortened and reworded |
| [US Energy Information Administration](https://www.eia.gov/international/analysis/country/PHL), International Energy Statistics, read in [Worldometer's copy](https://www.worldometers.info/electricity/philippines-electricity/) | 1980 to 1990 in `data/use_history.json` | US government work, public domain. EIA asks for credit |
| United Nations population, through [Our World in Data](https://github.com/owid/energy-data) | `people` in `data/use_history.json` | CC BY 4.0 |
| [GEM Global Active Faults Database](https://github.com/GEMScienceTools/gem-global-active-faults), Styron and Pagani (2020), with Philippine faults from Peñarubia and others (2019) | `data/faults.json`, and the fault distances in `data/exposure/` | CC BY-SA 4.0. Both keep this license. |
| [NOAA IBTrACS](https://www.ncei.noaa.gov/products/international-best-track-archive), version 4 revision 1, US Joint Typhoon Warning Center columns | `data/typhoons/`, and the typhoon counts in `data/exposure/` | US government data with full and open access. NOAA asks for credit. |
| [D3](https://d3js.org/) | loaded by `index.html` from jsDelivr | ISC |
| [Lilita One](https://fonts.google.com/specimen/Lilita+One) lettering | loaded by `css/styles.css` from jsDelivr | SIL Open Font License 1.1 |

Keep the credit line at the bottom of the page if you reuse it.

## Government and grid operator figures

Figures from DOE, NGCP and IEMOP belong to those agencies. Some were read from DOE and NGCP documents, some from news reports that quote them, and some from the indexed text of DOE files. Check the original before relying on a number.

| File | What it holds | Source |
|---|---|---|
| `data/alerts.json` | Visayas grid alerts, 2026. NGCP count of generation-related alerts, January to November 2026, as reported by Malaya Business Insight. | [Link](https://malaya.com.ph/special-features/the-visayas52-megawatt-margin/) |
| `data/availability.json` | Units named in outage notices. The last public report found for each generating unit that NGCP or DOE named as out, on maintenance, on reduced output or back in service, since October 2026. Not live status and not a full list. | [Link](https://www.pna.gov.ph/article/tight-supply-triggers-yellow-alert-over-visayas-grid) |
| `data/build_times.json` | Years to build a power plant, by type. Lead times in Table 3 of the US Energy Information Administration’s Assumptions to the Annual Energy Outlook 2026. US government work, public domain. Coal is left out because the table has it only with carbon capture. | [Link](https://www.eia.gov/Outlooks/Aeo/assumptions/pdf/EMM_Assumptions.pdf) |
| `data/energy_use.json` | Electricity use by kind of user, 2003 to 2025. DOE Power Statistics, in GWh: homes, commercial, industry, others, total sales, and total consumption with own use and losses. Read from the indexed text of DOE’s file, except 2025’s others, total sales and total consumption, and the total consumption for 2020 to 2024, which were read from DOE’s PDF on 2 January 2027. Each year’s parts add up to DOE’s printed sales total, within 1 GWh. people is the yearly population from the World Bank’s open data (CC BY 4.0). | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/1%20%20Summary%20Electricity%20Consumption%20System%20Demand%20Generation%20Installed%20and%20Dependable%20Capacity%202003%202025.pdf?prefix=dev%2Fmedia) |
| `data/exposure/` | How close each mapped site is to a hazard. For each plant, project, off-grid site and substation (k is its name and latitude, or a substation’s id): province (p), km to the nearest mapped active fault (f, n), km to the nearest active volcano (v, w), and typhoons from 2004 to 2024 whose typhoon-force winds reached it (t is how many, l the latest). Made by scripts/build_hazards.py. CC BY-SA 4.0, because of the fault data. | [Link](https://github.com/GEMScienceTools/gem-global-active-faults) |
| `data/faults.json` | Mapped active faults. Philippine faults from the GEM Global Active Faults Database, simplified. Source: Peñarubia and others, 2019. CC BY-SA 4.0. | [Link](https://github.com/GEMScienceTools/gem-global-active-faults) |
| `data/outage_totals.json` | Unavailable capacity in Visayas on alert days. NGCP’s count of plants on forced outage, plants on reduced output and the total MW unavailable, on alert days since June 2026 with a total in a news report. | [Link](https://www.manilatimes.net/2026/06/02/news/yellow-alert-up-for-visayas-power-grid-due-to-inadequate-supply/2356350) |
| `data/cables.json` | Undersea power cables. Transfer capacity from NGCP's Transmission Development Plan 2026 to 2050; landing points from NGCP and PIA where stated, otherwise approximate. MW figures checked against NGCP’s October 2026 report. | [Link](https://www.ngcp.ph/Attachment-Uploads/TDP%202026-2050%20Report_Aug17-2026-08-19-08-10-53.pdf) |
| `data/capacity.json` | Installed capacity, 2025. DOE 2025 Power Statistics: nameplate capacity in MW by technology, nationwide. No longer shown on the page, which now uses September 2026 figures. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/2%20%20Installed%20and%20Dependable%20Capacity%20per%20Grid%20and%20per%20technology%202003%202025.pdf?prefix=dev%2Fmedia) |
| `data/carbon_total.json` | DOE projection of power emissions, 2025. Emissions from energy transformation in million tonnes of CO2 equivalent, Reference Scenario, from Table 5 of the same DOE plan. A projection, not a measurement. | [Link](https://legacy.doe.gov.ph/sites/default/files/pdf/pep/PEP%202023-2050%20Vol.%20III_0.pdf) |
| `data/co2_factors.json` | CO2 factors for coal and gas plants. How much CO2 sub-bituminous coal and natural gas give off, in tonnes per terajoule. From the inventory manual of DENR's Environmental Management Bureau, page 18: 26.2 and 15.3 tonnes of carbon, times 44/12. They equal IPCC's 2006 defaults. The low and high factors are IPCC's 95% range. The plant efficiencies are this page's own assumptions. | [Link](https://climate.emb.gov.ph/wp-content/uploads/2016/06/GHG-Manual.pdf) |
| `data/co2_history.json` | Coal and gas power, 1990 to 2026. What the CO2 history is worked out from. 1990 to 2002: coal and gas shares of power from the World Bank (CC BY 4.0, IEA data), times DOE's totals. 2003 to 2025: DOE Power Statistics. 2026: Ember (CC BY 4.0), 12 months to September 2026. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/1%20%20Summary%20Electricity%20Consumption%20System%20Demand%20Generation%20Installed%20and%20Dependable%20Capacity%202003%202025.pdf?prefix=dev%2Fmedia) |
| `data/day_fit.json` | Fit and test of the hourly pattern. The usual evening high divided by the afternoon high, from the same NGCP file, and the average error when a pattern from 2023 and 2024 was tested on 2025. | [Link](https://www.ngcp.ph/Attachment-Uploads/operations/Hourly%20Demand%20per%20Grid.xlsx) |
| `data/day_pattern.json` | Usual hourly demand by month and kind of day. Medians worked out from NGCP's Hourly Demand per Grid file, 2023 to 2025: demand at 00:00 to 24:00 as a share of the week's usual weekday afternoon high. | [Link](https://www.ngcp.ph/Attachment-Uploads/operations/Hourly%20Demand%20per%20Grid.xlsx) |
| `data/demand_year.json` | Demand in 2025 by grid. All 8,760 hours of 2025 in NGCP's Hourly Demand per Grid file, added up in MWh. | [Link](https://www.ngcp.ph/Attachment-Uploads/operations/Hourly%20Demand%20per%20Grid.xlsx) |
| `data/doe_capacity.json` | DOE capacity by grid. DOE List of Existing Power Plants at 30 September 2026, in MW. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/DOE-EPIMB_LoEPP%20as%20of%20September%202026_LVM%20Summary.pdf?prefix=dev%2Fmedia) |
| `data/doe_weeks.json` | DOE weekly outlooks. Supply and demand by grid from DOE's weekly assessments. Add a row for each new week. | See description |
| `data/frequency_events.json` | Frequency drops, 2022 and 2026. The three incidents in DOE's 2022 incident list that state how low the frequency fell, and the 13 May 2026 disturbance, from the Philippine Information Agency's report and DOE figures quoted by the Inquirer. | [Link](https://pia.gov.ph/news/doe-probes-ngcp-over-massive-outages-insists-baseline-power-remains-stable/) |
| `data/frequency_limits.json` | Grid frequency limits. Limits around 60 Hz from the Philippine Grid Code 2016 Edition, approved by ERC. The wider limit is as described in a DOE draft circular on plant and grid audits. | [Link](https://legacy.doe.gov.ph/sites/default/files/pdf/announcements/draft-dc-on-paa-annex-a.pdf) |
| `data/generation.json` | Monthly generation, 2025. DOE 2025 Power Statistics: gross generation in MWh, nationwide, with natural gas from the Luzon table. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/7%2001%202025%20Monthly%20Combined%20Grid%20Off%20Grid%20Gross%20Generation%20per%20Technology.pdf?prefix=dev%2Fmedia) |
| `data/grid_factors.json` | DOE grid emission factors. National Grid Emission Factors for 2022 to 2024 in tonnes of CO2 per MWh, copied by hand from DOE's published table. The operating margin covers plants other than low-cost and must-run ones, which here means mostly coal, gas and oil. | [Link](https://doe.gov.ph/national-grid-emission-factor) |
| `data/gridsize.json` | Transmission grid size. NGCP lines, substations and transformer capacity at December 2025. Mindanao is the national total minus Luzon and Visayas. | [Link](https://www.ngcp.ph/Attachment-Uploads/TDP%202026-2050%20Report_Aug17-2026-08-19-08-10-53.pdf) |
| `data/home_rates.json` | Average home electricity rate of each utility since 2018. Yearly averages of DOE’s monthly residential rates, in pesos per kWh, with the number of months in each and the latest month. doe is the name in DOE’s sheet. | [Link](https://doe.gov.ph/data-and-prices/electricity) |
| `data/rates_info.json` | How far the home rates go. The last month counted in the yearly averages, when DOE’s sheet was read, and how many utilities had a rate for that month. | [Link](https://doe.gov.ph/data-and-prices/electricity) |
| `data/iemop.json` | Spot market averages, November 2026. IEMOP averages for the billing month that ended 25 November 2026, as reported by Context.ph. | [Link](https://context.ph/2026/12/16/lower-power-market-proces-in-november-maybease-december-electricity-bills/) |
| `data/infra.json` | Fuel and grid companies. Gas, LNG and oil sites from DOE's downstream report and news reports. Grid companies are from general knowledge. | [Link](https://prod-cms.doe.gov.ph/documents/d/guest/doe-downstream-oil-and-natural-gas) |
| `data/island_imports.json` | Power sent to Visayas, July 2026. DOE Undersecretary Mario Marasigan at a July 2026 briefing, as reported by The Freeman: about 450 MW from Mindanao and as much as 250 MW from Luzon. | [Link](https://www.philstar.com/the-freeman/cebu-news/2026/07/14/2542013/doe-assures-enough-power-supply-despite-visayas-woes) |
| `data/isle_capacity.json` | Capacity by island and type. DOE List of Existing Power Plants at 30 September 2026: installed MW. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/DOE-EPIMB_LoEPP%20as%20of%20September%202026_LVM%20Summary.pdf?prefix=dev%2Fmedia) |
| `data/isle_gen.json` | 2025 generation by island. DOE 2025 Power Statistics in MWh. The Visayas and Mindanao splits were worked out by subtracting from the national totals. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/7%2001%202025%20Monthly%20Combined%20Grid%20Off%20Grid%20Gross%20Generation%20per%20Technology.pdf?prefix=dev%2Fmedia) |
| `data/lastcheck.json` | Last check. When the DOE and NGCP figures were last looked up. | See description |
| `data/lines.json` | Main transmission lines. NGCP lines of 115 kV and up from OpenStreetMap's list. Lines marked routed have a mapped route in data/routes; the rest are drawn straight between substations. Cable connections and eastern Mindanao were added by hand. | [Link](https://wiki.openstreetmap.org/wiki/Power_networks/Philippines/List_of_power_lines) |
| `data/links.json` | Undersea link limits. The most Luzon and Mindanao can send to Visayas, in MW, from DOE. | [Link](https://doe.gov.ph/doe-steps-up-preparations-to-ensure-reliable-power-supply-in-2027) |
| `data/luzon_use.json` | Luzon electricity use, 2025. DOE 2025 Power Statistics: Luzon consumption by type of user in MWh. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/4.2%202025%20Monthly%20Electricity%20Sales%20and%20Power%20Consumption%20Data.pdf?prefix=dev%2Fmedia) |
| `data/microgrids.json` | Community microgrids. DOE's open microgrid file, read on 30 December 2026. Single-use systems such as solar pumps are left out, kW leaves out batteries, and a few place names were corrected. | [Link](https://doe.gov.ph/api/open/v1/microgrids.csv) |
| `data/mix_now.json` | Renewable share of generation, 2026. Energy Secretary Sharon Garin at a DOE briefing on 21 December 2026, as reported by BusinessWorld: nearly 26%, up from 24% the year before. | [Link](https://www.bworldonline.com/economy/2026/12/23/803223/doe-sets-intermediate-goal-of-30-re-by-2028/) |
| `data/offgrid_areas.json` | Main off-grid islands. Island names with DOE's June 2026 supply and demand figures where it gave them. | [Link](https://doe.gov.ph/news/press-releases/3530103--doe-secures-more-reliable-power-supply-in-off-grid-areas-additional-capacities-to-benefit-island-communities) |
| `data/offgrid_plants.json` | Off-grid power plants. Main plants on off-grid islands. Not a full list: DOE's March 2026 list was read in part through its indexed text, with gaps filled from ERC and DOE endorsement lists and DMCI's website. Each row names its source. | [Link](https://prod-cms.doe.gov.ph/documents/d/guest/6-list-of-existing-power-plants-off-grid-as-of-31-march-2026-pdf) |
| `data/offgrid_totals.json` | Off-grid capacity totals. DOE's installed and dependable MW for off-grid Luzon, Visayas and Mindanao at 31 March 2026. | [Link](https://prod-cms.doe.gov.ph/documents/d/guest/6-list-of-existing-power-plants-off-grid-as-of-31-march-2026-pdf) |
| `data/outages/` | Towns and their electric utilities. Simplified shapes of 1,641 towns and cities from James Faeldon's maps (MIT) of NAMRIA and PSA boundaries shared by OCHA (CC BY-IGO), and the utilities that serve each one from Beacon (MIT). It holds no outage notices. | [Link](https://github.com/faeldon/philippines-json-maps) |
| `data/outlook.json` | DOE outlook for 2027. DOE projected available capacity and peak demand, from its 23 December 2026 release. | [Link](https://doe.gov.ph/doe-steps-up-preparations-to-ensure-reliable-power-supply-in-2027) |
| `data/peak_outlook.json` | Past peaks and DOE’s long-term forecast. Sum of the three grids’ separate peaks in MW. record rows happened. plan rows are DOE’s forecast in its Power Development Plan 2023-2050; 2030 and 2040 are as quoted by the Climate Investment Funds. Each row names its source. | [Link](https://legacy.doe.gov.ph/node/27881) |
| `data/peaks.json` | Highest demand in 2026. Year-to-date peaks from DOE and NGCP as of mid-July 2026, reported by BusinessMirror, Inquirer and Edge Davao. | [Link](https://businessmirror.com.ph/2026/07/13/visayas-grid-remains-under-yellow-alert-on-july-13-as-doe-cites-ongoing-plant-outages-transmission-updates/) |
| `data/planned.json` | Planned power projects. DOE committed and indicative MW by island and type, 2025 to 2026. Each row names its source; the Luzon and Visayas split of some committed types is worked out. | [Link](https://prod-cms.doe.gov.ph/documents/d/guest/09-lvm-indicative-summary-5-pdf) |
| `data/planned_cables.json` | Planned undersea links. New island links in NGCP’s Transmission Development Plan 2026 to 2050 (October 2026 report), with target years. Batangas to Mindoro uses NGCP’s date as reported by BusinessWorld in March 2026. Positions are approximate. | [Link](https://www.ngcp.ph/Attachment-Uploads/TDP%202026-2050%20Report%201-2026-10-08-13-20-44.pdf) |
| `data/population.json` | People in each island group, 2024. PSA's 2024 Census of Population, added up from its regions. Luzon is the national total of 112,729,484 minus Visayas and Mindanao. | [Link](https://ptvnews.ph/ph-population-reaches-1127-m-psa/) |
| `data/population_outlook.json` | Population projections, 2020 to 2040. PSA’s 2020 Census-Based National Population Projections at 1 July, in thousands: low is Scenario 3, middle is Scenario 2, which PSA recommends for planning, and high is Scenario 1. | [Link](https://psa.gov.ph/sites/default/files/dhsd/Statistical%20Tables%20CBPP_0.pdf) |
| `data/price_areas.json` | People served by each utility, by province. Used only to estimate a price for each province. People in the towns each utility serves, from PSA’s 2020 Census. A town with two utilities is split evenly. served_2026 and served_2027 follow the seven towns of Davao del Norte that changed utility in 2026. | [Link](https://data.humdata.org/dataset/popn-single-year-age-sex-and-barangay-census-2020) |
| `data/prices.json` | Average electricity price of each utility, 2016 to 2024. PSA’s Table 5.7, from DOE’s Electric Power Industry Management Bureau. Pesos per kWh, one average a year for each of 145 cooperatives and private utilities. null means PSA prints no figure. CC BY 4.0. | [Link](https://psa.gov.ph/content/number-registered-electric-vehicles-reached-27767-2025) |
| `data/projects.json` | New power projects. Projects DOE's Task Force 200 is monitoring, December 2026. | [Link](https://doe.gov.ph/doe-steps-up-preparations-to-ensure-reliable-power-supply-in-2027) |
| `data/provinces.json` | Province outlines and mapped line lengths. 80 areas: outlines from Natural Earth (public domain), simplified and not official, with chartered cities joined to the province around them. km is the length of mapped power lines inside each, from OpenStreetMap (ODbL). | [Link](https://www.naturalearthdata.com/) |
| `data/readings.json` | Published NGCP daily outlooks. NGCP available capacity and peak demand on the dates found, with the site that reported each one. | See description |
| `data/response_sources.json` | Where the disaster response steps come from. The agency, page, link and terms of each source. label is the short name shown under a step. from is ph for the Philippines and intl for international guidance. read is page if the page or document was read, or passage if only the part used was. | [Link](https://www.napocor.gov.ph/) |
| `data/response_steps.json` | How the grid, electric companies and homes respond to a disaster. Steps before, during and after a typhoon, flood, earthquake, volcanic ash, and a blackout or short supply, in this page’s own words. for is grid or home, and who is the group that takes the step. sources lists the pages each step came from, by id in response_sources.json. | [Link](https://openknowledge.worldbank.org/handle/10986/31910) |
| `data/routes/` | Mapped power line routes. Routes of power lines and cables mapped by OpenStreetMap volunteers, from OpenGridMap's April 2019 extract, simplified to about 60 metres. Lines below 69 kV are marked local. ODbL 1.0. | [Link](https://github.com/OpenGridMap/transnet-models/tree/master/asia/philippines) |
| `data/sales.json` | Monthly electricity sales, 2025. DOE 2025 Power Statistics: nationwide electricity sales and system losses in MWh. December sales were added from DOE’s PDF on 2 January 2027, and the 12 months match its yearly total. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/4.2%202025%20Monthly%20Electricity%20Sales%20and%20Power%20Consumption%20Data.pdf?prefix=dev%2Fmedia) |
| `data/sites/` | Planned project sites. Committed and indicative projects with company, town, MW and target year, from DOE and NGCP lists dated 2025 to July 2026. Phases are merged; positions are approximate. Towns in two provinces now name both. Status checked on 2 January 2027 for the largest projects whose 2026 target had passed; those have a news field with its source. | [Link](https://www.ngcp.ph/Attachment-Uploads/TDP%202026-2050%20Report_Aug17-2026-08-19-08-10-53.pdf) |
| `data/stations.json` | Power stations on the main grids. Plants of 40 MW or more in Luzon from DOE's list at 30 September 2026. Smaller plants, Visayas and Mindanao mostly from a public copy of DOE's 2024 list, kept where they fit DOE's September 2026 totals. Each row names its source. Terra Solar, phase 1 was added from its owner’s announcement because DOE’s list doesn’t have it yet. Places were checked on 2 January 2027. | [Link](https://d24qbtp4vooyzi.cloudfront.net/api/media/file/DOE-EPIMB_LoEPP%20as%20of%20September%202026_Luzon%20Grid.pdf?prefix=dev%2Fmedia) |
| `data/substations.json` | Mapped substations. Substations mapped by OpenStreetMap volunteers, from the same April 2019 extract, with voltage and operator where the map gives them. ODbL 1.0. | [Link](https://github.com/OpenGridMap/transnet-models/tree/master/asia/philippines) |
| `data/typhoons/` | Typhoons whose typhoon-force winds reached a mapped site. 58 typhoons from 2004 to 2024. Each fix has hours from the start, latitude, longitude, wind in knots, and how far gale-force (34 knots) and typhoon-force (64 knots) winds reached, in nautical miles to the northeast, southeast, southwest and northwest. From NOAA’s IBTrACS v04r01, using the US Joint Typhoon Warning Center’s columns. | [Link](https://www.ncei.noaa.gov/products/international-best-track-archive) |
| `data/use_history.json` | Electricity used by customers, 1980 to 2002 and 2026. In GWh, after line losses and the power plants’ own use. basis is eia for figures of the US Energy Information Administration, doe for DOE’s, and estimate for this page’s own. 2003 to 2025 are in energy_use.json. people is the yearly population from the United Nations through Our World in Data (CC BY 4.0). | [Link](https://www.eia.gov/international/analysis/country/PHL) |
| `data/volcanoes.json` | Active volcanoes. The 24 volcanoes PHIVOLCS lists as active, with their positions. | [Link](https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/) |
| `data/wind_signals.json` | PAGASA’s wind signals and what each can do to power. Wind speeds in km/h, how many hours ahead PAGASA expects them, and the effect on electricity, in this page’s own words. | [Link](https://pagasa.dost.gov.ph/learning-tools/tropical-cyclone-wind-signal) |

## Loaded live by each visitor's browser

| Source | Used in | License |
|---|---|---|
| [Philippine Statistics Authority, OpenSTAT Table 14.1a](https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__3G__ELE__ES/0012F2BPES1.px), Total Primary Energy Supply by Source | the imported energy line, requested by each visitor's browser from PSA's open data API | [CC BY 4.0](https://openstat.psa.gov.ph/Terms). The import share is worked out here: imported energy divided by total energy. |
| [Open-Meteo](https://open-meteo.com/) | wind and cloud on the map, and the Weather tab. These are a weather model's figures, not station readings or plant output. A copy is kept in the browser for 20 minutes to limit requests. | [CC BY 4.0](https://open-meteo.com/en/licence). The free service is for [non-commercial use](https://open-meteo.com/en/terms) only, so a page with ads or sales needs a paid plan. |

DOE and NGCP publish documents and spreadsheets. No public API for live grid data was found on either site.

## About the future demand estimate

`js/future.js` carries past growth forward to 2040. It is this page's own projection for the whole country, not a DOE forecast.

- **Homes:** PSA's projected population × electricity used at home by each person. Use by each person in the past is DOE's home use ÷ the World Bank's population.
- **Industry, offices and shops:** DOE's recorded use, carried forward.
- **Other users, plants' own use and losses:** held at their 2025 share of all power made, about 21%. That share was 20 to 24% from 2003 to 2019.
- **Growth rates:** the past growth case uses DOE's whole record, 2003 to 2025. The slower and faster cases use the slowest and fastest ten years in that record for each part, with PSA's Scenarios 3 and 1.
- **Peak demand:** grows in step with yearly use, from the three grids' separate 2026 peaks added together, 20,088 MW.
- **Supply:** the capacity DOE expects to be available in 2027, 23,506 MW, plus firm coal, gas, hydro, geothermal, biomass and oil plans of 40 MW or more dated 2028 or later. Solar and wind start at 0% because demand stays high after sunset; readers can change that. Nothing is taken off for closures or delays.
- **Test:** the same method, given only the years up to 2010 to 2015, was compared with DOE's record ten years later. All six estimates were too low, by 3 to 13%.
- **Against DOE:** its Power Development Plan has 68,483 MW in 2050. The 2030 and 2040 figures, 25,400 and 42,800 MW, are as quoted in the [Climate Investment Funds' 2024 plan for the Philippines](https://www.cif.org/sites/cif_enc/files/2024-06/act_ip_philippines_rev.0_05302024.pdf). Both are above this page's past growth case.
- **How DOE's table was read:** DOE's site didn't allow the PDF to be opened while building this, so the numbers come from the text a search engine had indexed. DOE's 2025 Power Statistics page now links to a copy that opens, and 2025's other users (3,697 GWh), total sales (105,741 GWh) and total consumption (126,378 GWh) were read from it on 2 January 2027. For 2003 to 2025, the four kinds of user add up to DOE's printed sales total, within 1 GWh, in every year.

## About power used each year since 1980

`js/use.js` shows the electricity that customers used: DOE's "total sales". Line losses and the power plants' own use aren't counted.

- **2003 to 2025:** DOE Power Statistics, in `data/energy_use.json`.
- **1991 to 2002:** DOE's figures, as printed in Table 4 of a [University of the Philippines discussion paper](https://pre.econ.upd.edu.ph/upsedp/index.php/dp/article/download/72/64) (No. 0710, 2007), column "Consumption by all sectors". DOE may have revised some since: the paper's 2003 figure is 0.2% below DOE's figure today.
- **1981 to 1990:** EIA's net consumption. Before 2000 it is net of plants' own use and losses, the same idea as DOE's sales. In the years both exist, EIA's is 0.5% above DOE's in 1981, 3% below in 1991, 8% below in 1992, 6% below in 1993, and within 1% in 1994 and 1996. From 2000 EIA's figure includes plants' own use, so it isn't used: for 2003 it is 46.13 TWh, which is DOE's sales plus its own-use figure exactly.
- **1980:** EIA's 16.77 TWh takes off only 1.8% for losses, against 12.3% in 1981. This page uses EIA's generation, 17.07 TWh, less 12.3%, which gives 15.0.
- **2026:** DOE's 2025 sales × the three grids' highest demand in 2026 (20,088 MW, in `data/peaks.json`) ÷ their highest hours in 2025 (19,076 MW, from NGCP's hourly file). Tested on 2014 to 2025, this was off by 1.4% on average and 3.3% at most. That gives 111 TWh, likely 108 to 115.
- **Why not Ember for 2026:** its [monthly file](https://ember-energy.org/data/monthly-electricity-data/) (CC BY 4.0) from mid-December 2026 has demand 5% lower in January to September than a year before. [A newer copy](https://worldpowermonitor.com/countries/philippines/) has it 8% higher for January to November. NGCP's peak readings in 2026 were mostly 3 to 10% above the same weeks of 2025, so the lower one looks incomplete.
- **To replace later:** DOE's 2026 totals, when published. The Philippine Institute for Development Studies has a [table](https://seis.pids.gov.ph/index.php?id=168&r=databank%2Ffrontend%2Fdataset%2Fview-table) that seems to hold DOE's series back to 1973. Only 2014 to 2023 could be read on 2 January 2027. Its older years should replace EIA's.

## About the hazard layers

They show what is near a hazard. They don't say what would break, and they aren't a warning.

- **Typhoons:** a site counts when the storm's typhoon-force winds (64 knots or more, averaged over one minute) passed over it. Each storm is moved in straight lines between its 3-hourly fixes and checked every 10 minutes, using the wind reach given for its northeast, southeast, southwest and northwest quarters. Those wind sizes are forecasters' best estimates and ignore hills and buildings. The years are 2004 to 2024: earlier typhoons have no wind sizes, and 2025 and 2026 had none in the copy used.
- **Copy used:** NOAA's file `ibtracs.WP.list.v04r01.csv`, read from a public GitHub copy with data to 27 October 2026, because NOAA's own site couldn't be reached while building this.
- **Faults:** the straight-line distance to the nearest mapped line, on a local flat plane. Lines are simplified to about 200 metres, and not every fault is known or mapped.
- **Volcanoes:** the distance to the position PHIVOLCS gives for each of its 24 active volcanoes.
- **Provinces:** a site's province comes from its written address where it has one, and from the outline around it otherwise. Chartered cities, such as Davao City, are counted with the province around them. Maguindanao, Davao del Sur and Surigao del Norte include the provinces split from them.
- **Not included:** floods, landslides and storm surge. [Project NOAH's maps](https://noah.up.edu.ph/) are openly licensed (ODbL) but too large for this page, so it links to them instead.

Run `scripts/build_hazards.py` again after changing plants, projects, off-grid sites or substations. `scripts/check_data.py` reports any site that has no hazard row.

## About the disaster response section

“When disaster hits the power” shows what the grid, electric companies, homes and buildings do before, during and after a typhoon, flood, earthquake, volcanic ash, and a blackout or short supply. It is not a warning service, an official guide or a manual for crews.

- **`data/response_steps.json`:** one row for each step, in this page's own words, with who takes it and the id of every source it came from. To change a step, read its source first. `scripts/check_data.py` fails if a step has no source.
- **`data/response_sources.json`:** the sources below. `from` is `ph` for the Philippines and `intl` for international guidance, which may not be required here.
- **`data/wind_signals.json`:** PAGASA's five wind signals, and what its page says each can do to power.
- **Philippine side:** DOE's Energy Resiliency Policy (DC2018-01-0001 and DC2022-06-0028), the Philippine Grid Code, the rules of RA 11039 for electric cooperatives, NGCP's disaster plan, and orders given after the 2026 magnitude 7.8 earthquake in Mindanao.
- **International side:** the World Bank's *Stronger Power* for lines, substations and plants, the US Geological Survey for volcanic ash, and US agencies for electrical safety at home.
- **Not read in full:** the Grid Code's text wouldn't open on 2 January 2027, so its alerts, yearly drills, load dropping and black start come from passages in search results. The RA 11039 rules were read on a law site, not an official one.
- **Left out:** DOST's RED handbook, which wouldn't open, and the Senate's Disaster Preparedness and First Aid Handbook, which doesn't allow reuse. Lightning, landslides, storm surge, electrical fires, cyberattacks and full first aid aren't covered.

All were read on 2 January 2027. “The passage used” means only that part was read, in search results.

| Source | How much was read | Terms |
|---|---|---|
| [DOE, Overview of the Energy Resiliency Policy and the Task Force on Energy Resiliency](https://thedocs.worldbank.org/en/doc/06a552f10befc7103be32da2b2442684-0450022025/original/Overview-ERP-Philippines.pdf) | Page or document | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [DOE through ReliefWeb, DOE gears up for “The Big One”, updates National Energy Contingency Plan](https://reliefweb.int/report/philippines/doe-gears-big-one-updates-national-energy-contingency-plan) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [DOE, NEA and NPC, DOE, NEA and NPC mobilize rapid response teams after the magnitude 7.8 Mindanao earthquake](https://www.napocor.gov.ph/%F0%9D%90%83%F0%9D%90%8E%F0%9D%90%84-%F0%9D%90%8D%F0%9D%90%84%F0%9D%90%80-%F0%9D%90%8D%F0%9D%90%8F%F0%9D%90%82-%F0%9D%90%8C%F0%9D%90%A8%F0%9D%90%9B%F0%9D%90%A2%F0%9D%90%A5%F0%9D%90%A2%F0%9D%90%B3/) | Page or document | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [Philippine Grid Code, Philippine Grid Code, 2016 edition, approved by the ERC: alerts and emergency procedures](https://policy.asiapacificenergy.org/node/2978) | The passage used | Philippine law or regulation, no copyright |
| [RA 11039 rules, Rules of the Electric Cooperatives Emergency and Resiliency Fund Act, 2018](https://legaldex.com/laws/electric-cooperatives-emergency-and-resiliency-fund-act-irr-of-ra) | Page or document | Philippine law or regulation, no copyright |
| [NGCP through PNA, NGCP assures public of readiness vs. current weather disturbances, July 2025](https://www.pna.gov.ph/articles/1254998) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [NGCP, Disaster-proofing the Philippine grid for long-term resilience](https://ngcp.ph/article?cid=15541) | The passage used | Free to read, but no open licence was found. It is described in this page’s own words. |
| [RA 10121, Philippine Disaster Risk Reduction and Management Act of 2010, Section 15](https://wrd.unwomen.org/sites/default/files/2023-02/PHILIPPINES_National_DM_Act.pdf) | The passage used | Philippine law or regulation, no copyright |
| [PAGASA, Tropical Cyclone Wind Signals](https://pagasa.dost.gov.ph/learning-tools/tropical-cyclone-wind-signal) | Page or document | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [PAGASA, Floods: safety rules](https://www.pagasa.dost.gov.ph/learning-tools/floods) | Page or document | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [Meralco through PNA, Flood reminders, September 2022](https://www.pna.gov.ph/articles/1184558) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [Dagupan Electric through PNA, Electric company issues flood safety tips, 2018](https://www.pna.gov.ph/articles/1042514) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [DOH through PNA, Earthquake reminders, in a report on a magnitude 5.3 quake in Bicol, 2026](https://www.pna.gov.ph/articles/1276698) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [PHIVOLCS, Primer on the 2 December 2023 Surigao del Sur earthquake: recommendations](https://www.phivolcs.dost.gov.ph/primer-on-the-02-december-2023-magnitude-mw-7-4-offshore-surigao-del-sur-earthquake/) | Page or document | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [PHIVOLCS, Are you ready? Know what to do in case of a tsunami](https://www.phivolcs.dost.gov.ph/press-release-are-you-ready-know-what-to-do-in-case-of-a-tsunami/) | Page or document | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [PHIVOLCS through PIA, Tips on how to deal with aftershocks](https://pia.gov.ph/features/phivolcs-shares-tips-on-how-to-deal-with-aftershocks-2/) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [PHIVOLCS through PNA, Safety measures against ashfall, in a report on Mayon, 2026](https://www.pna.gov.ph/articles/1268183) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [DOH through PNA, DOH warns of health risks from volcano eruption, 2020](https://www.pna.gov.ph/articles/1090692) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [DILG through PIA, Unified 911: free, 24 hours a day](https://pia.gov.ph/press-release/dilg-unified-911-protects-senior-citizens-in-emergencies/) | The passage used | Philippine government work. Section 176 of the Intellectual Property Code gives it no copyright, but using it for profit needs the agency’s approval. |
| [World Bank, Stronger Power: Improving Power Sector Resilience to Natural Hazards, by Nicolas and others (2019)](https://openknowledge.worldbank.org/handle/10986/31910) | Page or document | CC BY 3.0 IGO, © World Bank. Shortened and reworded here. |
| [US Geological Survey, Volcanic ash: response plan for power system operators](https://volcanoes.usgs.gov/volcanic_ash/response_plan_power.html) | Page or document | US government work, public domain |
| [US Geological Survey, Volcanic ash: transmission and distribution](https://volcanoes.usgs.gov/volcanic_ash/transmission_distribution.html) | The passage used | US government work, public domain |
| [US Geological Survey, Volcanic ash: removal from insulators](https://volcanoes.usgs.gov/volcanic_ash/ash_removal_from_insulators.html) | The passage used | US government work, public domain |
| [US Department of Energy, Floods and power restoration: 5 things to know](https://www.energy.gov/documents/power-restorationfloodsprocess082717pdf) | The passage used | US government work, public domain |
| [US CDC, How to protect yourself from electrical hazards](https://www.cdc.gov/disasters/elecgenerators.html) | Page or document | US government work, public domain |
| [US CDC, How to prevent getting hurt or sick after a disaster](https://www.cdc.gov/natural-disasters/response) | The passage used | US government work, public domain |
| [US Ready.gov, Power outages](https://www.ready.gov/power-outages) | The passage used | US government work, public domain |
| [US CPSC, Replace circuit breakers, GFCIs and fuses that have been under water](https://www.cpsc.gov/Newsroom/News-Releases/1997/Warning-to-Flood-Victims-Replace-All-Gas-Control-Valves-Electric-Circuit-Breakers-GFCIs-and-Fuses-That-Have-Been-Under-Water) | The passage used | US government work, public domain |
| [US FEMA, Hurricane recovery issue paper: electrical safety](https://www.fema.gov/sites/default/files/2020-07/disaster_assistance_support_center_2017.pdf) | The passage used | US government work, public domain |
| [UN Sendai Framework, Sendai Framework for Disaster Risk Reduction 2015 to 2030](https://www.undrr.org/implementing-sendai-framework/what-sendai-framework) | The passage used | Free to read, but no open licence was found. It is described in this page’s own words. |

## About the carbon estimate

- **Low end:** DOE's operating margin factor for 2022 to 2024 (0.7310 t/MWh for Luzon and Visayas together, 0.8519 for Mindanao), times the share of power that comes from coal, oil and gas. DOE's note says it used the simple operating margin method, which leaves out low-cost and must-run plants. Those are taken here to be the renewables.
- **The factors:** [DOE's file](https://doe.gov.ph/national-grid-emission-factor) is a scanned image, so the numbers were typed in from it. `scripts/check_data.py` checks that DOE's combined margins follow from the operating and build margins.
- **2026 mix:** each grid's coal, oil and gas share in 2025, scaled so that the national renewable share moves from 24.7% to the 26% DOE gave in December 2026. DOE hasn't published 2026 generation by grid.
- **High end:** raised by 15%. That is the gap between the same sum for 2025 and the 78.16 million tonnes DOE's plan projected for energy transformation that year. In 2020 nearly all of that sector was power generation: 71.2 of 71.75 million tonnes.
- Both are multiplied by the page's demand estimate, which has its own error. One yearly mix is used, so hours with more solar or more coal look the same. Mining, shipping and building plants are not counted.

## How the CO₂ history is worked out

`js/co2.js` works out CO₂ from coal and gas plants for each year. Nothing here is measured at a plant.

- **1990 to 2026:** power made × the CO₂ factor ÷ plant efficiency. The factors come from page 18 of [Tracking Greenhouse Gases: An Inventory Manual](https://climate.emb.gov.ph/wp-content/uploads/2016/06/GHG-Manual.pdf), by DENR's Environmental Management Bureau: 26.2 t of carbon per TJ for sub-bituminous coal and 15.3 for natural gas. Times 44/12, that is 96.1 and 56.1 t of CO₂, the same as IPCC's 2006 defaults. The efficiencies, 37% and 54%, are this page's assumptions. That gives 0.935 and 0.374 t per MWh.
- **Range:** IPCC's 95% range with efficiencies of 34 to 40% for coal and 48 to 60% for gas.
- **1990 to 2002 power:** the World Bank's coal and gas shares × total generation. The shares were read from an older public copy of the World Bank's file and are within 0.1% of its [live data](https://api.worldbank.org/v2/country/PHL/indicator/EG.ELC.COAL.ZS?format=json&date=1990:2003&per_page=50), checked on 31 December 2026. They give exactly the coal figures published for 1992, 1998 and 2000 in [PIDS Discussion Paper 2002-26](https://pidswebs.pids.gov.ph/CDN/PUBLICATIONS/pidsdps0226.pdf), and Ember's for 2000 to 2002.
- **2026:** the 12 months from October 2025 to September 2026, so it overlaps 2025. Replace it with DOE's full year when that is published.
- **Against DOE's own figures:** DOE's Philippine Energy Plan 2023-2050, [Volume I](https://prod-cms.doe.gov.ph/documents/d/eppb/pep_2023-2050_-28volume_i-29-pdf), gives 73.9 million tonnes of CO₂ equivalent for power generation in 2021 and 76.3 in 2022. This page has 65 and 69 for coal and gas. DOE's total also counts oil plants and other greenhouse gases.
- **Against the Global Carbon Project:** its coal total covers every use of coal, so it should be higher than this page's coal figure. In 1997, 1998, 2001 and 2002 it is lower. One of the two must be off in those years.

### Which CO₂ sources are open

| Source | Used for | Terms |
|---|---|---|
| World Bank data, Ember, Global Carbon Project | power shares for 1990 to 2002, the 2026 row, comparison | CC BY 4.0 |
| DOE Power Statistics, Energy Plan and National Grid Emission Factor; DENR's inventory manual | power for 2003 to 2025, comparison, the Carbon tab, CO₂ factors | Philippine government works. Section 176 of the Intellectual Property Code gives them no copyright, but using them for profit needs the agency's approval. |
| IPCC 2006 Guidelines | the likely range only | Not openly licensed. [IPCC's terms](https://archive.ipcc.ch/home_copyright.shtml) allow short excerpts for personal, non-commercial use with credit. Other uses need permission. |
| PIDS Discussion Paper 2002-26 | checking 1992, 1998 and 2000 | No open licence found |
| BusinessWorld | DOE's 2026 renewable share on the Carbon tab | News report, no open licence |

No year's main estimate comes from the last three. Only a few numbers are taken from them, with credit.

The record starts in 1990 because no openly licensed source was found that separates power plants' coal from other coal before then.

## About plant availability

`js/avail.js` shows units that NGCP or DOE named in public notices. It is not live status and not a full list. On its map, each unit sits at its plant's position in `data/stations.json`, moved slightly where marks would overlap. A small dot is a plant with no report found, which doesn't mean it is running.

- **`data/availability.json`:** one row for each unit, holding only the last report found. `state` is `reduced` (derated), `planned` (planned outage), `forced` (forced outage) or `back` (back in service). `reported` is the date of the report, not today's status. `since` is the first report of its current state. `due` is when DOE expected the unit back. `scripts/add_updates.py` replaces a unit's row when a newer report is found.
- **`data/outage_totals.json`:** NGCP's Visayas totals on alert days found in news reports. A missing count means the report didn't give it. The 22 plants on forced outage for 2 December are the sum of the counts by month in that report.
- **Not included:** which plants are held in reserve, and the daily status of every plant. No public list of either was found.
- **Planned dates:** the [DOE-approved Grid Operating and Maintenance Program](https://www.wesm.ph/library/downloads/view-download/documents/grid-operating-and-maintenance-program/doe-approved-grid-operating-and-maintenance-program) (GOMP) has them, in a PDF. They haven't been added here yet.
- **Terms:** the facts come from NGCP advisories and DOE briefings. Most were read in news reports, which are not openly licensed, so only names, dates and numbers are used and each row links to its report.

## Project status check, 2 January 2027

Each project's year is a target printed in a DOE list, not a promise. The page says so when that year has passed. The largest ones were looked up, and the details card shows what was found:

- **Terra Solar:** DOE's July 2026 list has it as one 2,500 MW committed project. Its owner [says](https://spnec.ph/home-rev-2/) 600 MW began commercial operation on 3 September 2026. The page counts that part as an existing plant and the other 1,900 MW as a firm plan. DOE's existing-plant total for September 2026 doesn't include it yet, so the page's total doesn't either.
- **Masinloc units 4 and 5 and Bugallon Solar:** no report was found that either is in commercial operation.
- **Towns in two provinces:** DOE's lists print the town names only. Each place now names both provinces.
- Corrections are in `scripts/site_updates.json`.

## About brownouts

`js/brownout.js` shows outage notices by town. It is not a live view of who has power.

- **Where notices come from:** the visitor's browser asks [Beacon](https://beacon.jmrecondo.com)'s Open Data API (`/api/v1/outages`) for the utilities in the picked area only, and keeps the answer for five minutes. Nothing is asked until an area is picked. Dates are limited to what that API offers: today, this week and last week.
- **National tab:** Beacon's own map in a frame. It loads only when that tab is opened.
- **Nothing is saved:** no notice is stored in this repository. Beacon reads 132 of its 133 utilities from [brownoutba.com](https://brownoutba.com/) and one from BENECO. Beacon's NOTICE gives brownoutba.com's data as CC BY 4.0, but [brownoutba.com's terms](https://brownoutba.com/terms), read on 2 January 2027, name no licence and ask people to get in touch before reusing its data at scale. Ask them before storing or republishing it.
- **Limits:** notices can be late, missing or placed in the wrong town. No notice doesn't mean there is no brownout. Utilities differ in how much they post, so counts don't rank them.
- **Design:** the layout, colours, labels and map rules are adapted from Beacon, copyright 2026 Juan Miguel Recondo, under the MIT License in `licenses/beacon.txt`.
- **Town codes:** Beacon uses the PSGC of mid-2024 and the shapes use the third quarter of 2026. Sulu's codes are converted, and Manila's districts share one shape. One listed code has no shape.

## About electricity prices

`js/prices.js` shows an estimated average price for each province for each year since 2024. These are this page's own estimates, not PSA or DOE figures, and not today's rates.

- **2024:** PSA's Table 5.7 gives one average price a year for each electric utility, in pesos. PSA's report describes the rates per kilowatt-hour.
- **After 2024:** DOE's [monthly sheet](https://doe.gov.ph/data-and-prices/electricity) has the home (residential) rate of each utility. The yearly figure is the plain average of its months. A utility needs at least six months in a year to count, and a year appears on the page once half the utilities have that many.
- **Updates:** a scheduled task reads DOE's sheet each morning and runs `scripts/update_home_rates.py`. A new month counts once at least half as many utilities have a rate as in the fullest month of the year before it. DOE fills in late months and corrects old ones, so averages can move a little. `data/rates_info.json` has the last month counted and the day the sheet was last read with changes.
- **Why the years can be compared:** PSA's 2024 figure equals the average of DOE's 2024 months for 128 of the 132 utilities with both. The other four are IEC, First Bay Power, MECO and CEPALCO. The page uses PSA's figure for 2024.
- **What the rate covers:** homes. DOE doesn't say how it works out each rate. For 2026, [ph-energy-data](https://github.com/kimileeee/ph-energy-data) by Kim Williame Lee (ODC-BY 1.0) checked DOE's sheet against utilities' own documents and found that Meralco's equals its published total at 200 kWh a month.
- **Checked against DOE's own statements:** the June 2026 rates for SOLECO (16.57), PELCO III (9.07), BISELCO (24.92) and Meralco (14.48) match those DOE gave the press in July 2026.
- **The estimate:** each utility's average for the year, weighted by the people in the towns it serves. If one utility serves the whole province, the estimate is that utility's own average. A town with two utilities is split evenly. The weights are people, not electricity sold.
- **Who serves which town:** Beacon's list in `data/outages/`, with 11 cities and towns added by hand from [Wikipedia's list of utilities](https://en.wikipedia.org/wiki/List_of_electric_distribution_utilities_in_the_Philippines): Cabanatuan, Olongapo, Tarlac City, Bauan, Iloilo City, Tagbilaran, Cotabato City, Davao City, and San Fernando, Bauang and San Juan in La Union. Towns with no listed utility don't count.
- **Davao del Norte:** seven towns [began moving](https://mb.com.ph/2026/05/26/davao-light-takes-over-power-distribution-in-4-davao-del-norte-areas) from NORDECO to Davao Light in 2026. They count as NORDECO's for 2024 and 2025, are split evenly for 2026, and count as Davao Light's after that. DOE has no 2026 rate for NORDECO, so that year rests on Davao Light alone.
- **Gaps:** a province needs figures for utilities serving at least half its people. There is no estimate for Sulu, Tawi-Tawi and Maguindanao in any year, for Abra, Misamis Occidental and Nueva Vizcaya in 2025, for Basilan in 2025 and 2026, or for Davao de Oro in 2026. Where the utilities covered change between two years, the page doesn't compare them.
- **Left out:** Clark, Subic, Lima, Malvar, Balamban and Mactan economic zones, and PRESCO, which serves parts of four Pampanga towns.
- **Older years:** the trend lines use DOE's monthly rates for 2018 to 2023. PSA's figures for those years don't match DOE's, so they stay in `data/prices.json` but aren't shown.
- **Unusual months:** a few stand out, such as 2.12 for SAJELCO in March 2025. They are kept as DOE entered them. Values outside 1 to 40 pesos are left out.

## About frequency

- The limits are from the Philippine Grid Code 2016 Edition: 59.7 to 60.3 Hz normally. The 59.4 to 60.6 Hz limit after the loss of one major element is as described in a DOE draft circular on audits.
- The 2022 drops are the only incidents in DOE's 2022 list that state a frequency. The 13 May 2026 drop is from the Philippine Information Agency's report of 19 May 2026; the 2,462.1 MW cut off is DOE's figure, quoted by the Inquirer. Nothing on the page is a live or estimated frequency.

## About power moved between grids

- For each grid: NGCP's demand for 2025, minus what its own plants generated in DOE's 2025 Power Statistics. Generation is counted before plants use some themselves, so the same share (6.7%, the gap between the two national totals) is taken off every grid.
- The "at least" and "at most" figures leave that share out. Real losses differ by plant type, so treat the middle figures as rough.
- IEMOP publishes schedules for the cables, but they are not used here. See "Not included".

## About the power station lists

- DOE's September 2026 lists for Visayas and Mindanao couldn't be opened. Those plants, and Luzon plants under 40 MW, come from the copy of DOE's 2024 list in [archer1992/proj1energy](https://github.com/archer1992/proj1energy), with a few rows updated from the indexed text of DOE's April 2026 list.
- Each type was checked against DOE's September 2026 total for its grid. Coal matches in all three grids.
- Unified Leyte, Malita and Nabas were worked out as DOE's total minus the other plants of the same type.
- DOE's off-grid list for 31 March 2026 couldn't be opened either. Its totals and the plants shown were read from its indexed text in search results.
- In DOE's microgrid file, "total capacity" adds battery kWh to kW for hybrid systems. This page adds up only the solar, diesel and other generating kW.

## About NGCP's hourly demand

- `day_pattern.json` and `day_fit.json` hold averages worked out for this page, not NGCP's own figures. The Excel file itself is not copied here.
- NGCP's site couldn't be opened while building this, so the file was read from the copy in [jstnphlp/css142p-luzon-demand-simulation](https://github.com/jstnphlp/css142p-luzon-demand-simulation). Its checksum matches the one that project recorded when it downloaded the file from NGCP (SHA-256 `c7b22f60df84a00065d73217a946e222236a5fc1a3fb5adfac319517926f199b`).
- NGCP labels the hours 1 to 24 without saying which clock time each one means. They are read as 01:00 to 24:00, which lined up best with the daily rise and fall in IEMOP's published schedules. That one check is the only use made of them.
- NGCP's operations page says "All rights reserved" and gives no terms for reusing its data. Ask NGCP before using it commercially.
- In the test, weeks with fewer than two ordinary weekdays were left out.

## Not included

IEMOP's 5-minute dispatch schedules (`rtd.json`) are left out, and no figure in this repository is worked out from them. See the README.
