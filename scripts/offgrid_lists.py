"""Off-grid islands, their plants, and DOE's microgrid projects, as plain lists.

PLANTS rows: island | grid | name | type | operator | town | province | MW | dependable MW | lat,lon | source
             (grid is how DOE groups the island: luz, vis or min)
AREAS rows:  island | grid | who else supplies it, or demand figures
MICRO rows:  grid | site | town | province | kind | status | owner | solar kW | diesel kW | other kW | battery kWh | homes | lat,lon

PLANTS is not DOE's full list. DOE's file could only be read in part, through its indexed text, so
some plants are missing, mostly small diesel sets. Never add PLANTS up and call it an island's total.
MICRO is every row of DOE's microgrid file that serves a community; the solar pumps, hospitals and
other single-use systems in it are left out. DOE's "total capacity" adds battery kWh to kW for hybrid
systems, so it is not used here. A few towns and provinces in it were corrected.
"""
D, E, O = 'DOE off-grid list, March 2026', 'ERC list, September 2026', 'DOE endorsements, 2025'
PLANTS = f'''Masbate|luz|Masbate coal plant|Coal|DMCI Masbate Power Corporation|Mobo|Masbate|15|15|12.345,123.64|{D}
Masbate|luz|Mobo diesel|Oil|DMCI Masbate Power Corporation|Mobo|Masbate|21.05|14.85|12.33,123.665|{D}
Masbate|luz|Cataingan diesel|Oil|DMCI Masbate Power Corporation|Cataingan|Masbate|8.35||12.003,123.992|{E}
Masbate|luz|Balud diesel|Oil|DMCI Masbate Power Corporation|Balud|Masbate|3.52|2.55|12.037,123.194|{D}
Masbate|luz|Ticao diesel|Oil|National Power Corporation|San Jacinto|Masbate|4.3|3.4|12.568,123.734|{D}
Masbate|luz|Power Barge 114, Ticao|Oil|National Power Corporation|San Jacinto|Masbate|1.88|1.4|12.555,123.745|{D}
Palawan|luz|Narra coal plant|Coal|DMCI Power Corporation|Narra|Palawan|15|13.5|9.269,118.404|{D}
Palawan|luz|Irawan diesel|Oil|DMCI Power Corporation|Puerto Princesa City|Palawan|21.8|21.45|9.79,118.69|{D}
Palawan|luz|Port Barton diesel|Oil|Powersource Philippines, Inc.|San Vicente|Palawan|1.67|1.33|10.409,119.183|{D}
Palawan|luz|Araceli diesel|Oil|National Power Corporation|Araceli|Palawan|1.47|1.21|10.553,119.991|{D}
Busuanga and Coron|luz|Coron bunker|Oil|Calamian Islands Power Corporation|Coron|Palawan|7.74|5.5|11.999,120.204|{D}
Busuanga and Coron|luz|Coron emergency units|Oil|Calamian Islands Power Corporation|Busuanga|Palawan|6.63|6.12|12.06,120.12|{D}
Busuanga and Coron|luz|Busuanga diesel|Oil|Calamian Islands Power Corporation|Busuanga|Palawan|0.91|0.64|12.16,119.95|{D}
Mindoro|luz|Calapan bunker|Oil|DMCI Power Corporation|Calapan City|Oriental Mindoro|15|15|13.412,121.18|{D}
Mindoro|luz|Calapan diesel, lot 1|Oil|DMCI Power Corporation|Calapan City|Oriental Mindoro|4|3.2|13.395,121.195|{D}
Mindoro|luz|Power One, Calapan|Oil|Power One Corporation|Calapan City|Oriental Mindoro|15.5|7.34|13.38,121.17|{D}
Mindoro|luz|Pinamalayan diesel|Oil|Mindoro Grid Corporation|Pinamalayan|Oriental Mindoro|9.7|5.6|13.046,121.462|{D}
Mindoro|luz|Puerto Galera Wind|Wind|Philippine Hybrid Energy Systems, Inc.|Puerto Galera|Oriental Mindoro|16.56|16|13.49,120.94|{D}
Catanduanes|luz|Hitoma hydro|Hydro|Sunwest Water and Electric Company, Inc.|Caramoran|Catanduanes|2.1|2.1|13.96,124.16|{D}
Catanduanes|luz|Solong diesel|Oil|Sunwest Water and Electric Company, Inc.|San Miguel|Catanduanes|5||13.68,124.28|{O}
Marinduque|luz|Boac diesel|Oil|National Power Corporation|Boac|Marinduque|15.2|12.1|13.446,121.84|{D}
Romblon, Tablas and Sibuyan|luz|Tablas diesel, Odiongan|Oil|Suweco Tablas Energy Corporation|Odiongan|Romblon|14.64|11.7|12.402,121.992|{D}
Romblon, Tablas and Sibuyan|luz|Tumingad Solar|Solar|Suweco Tablas Energy Corporation|Odiongan|Romblon|10.12|7.92|12.38,122.01|{D}
Romblon, Tablas and Sibuyan|luz|San Agustin diesel|Oil|Suweco Tablas Energy Corporation|San Agustin|Romblon|7.84|6.27|12.57,122.13|{D}
Romblon, Tablas and Sibuyan|luz|Romblon diesel|Oil|National Power Corporation|Romblon|Romblon|3||12.575,122.271|{E}
Romblon, Tablas and Sibuyan|luz|Cantingas hydro, Sibuyan|Hydro|Romblon Electric Cooperative|San Fernando|Romblon|1.35||12.328,122.58|DOE microgrid file
Romblon, Tablas and Sibuyan|luz|Romblon Wind|Wind|Romblon Electric Cooperative|Romblon|Romblon|0.98|0.9|12.55,122.26|{D}
Batanes|luz|Basco diesel|Oil|National Power Corporation|Basco|Batanes|6.33|3.25|20.449,121.97|{D}
Batanes|luz|Itbayat diesel|Oil|National Power Corporation|Itbayat|Batanes|0.85|0.54|20.787,121.842|{D}
Polillo|luz|Polillo diesel|Oil|Renesons Energy Polillo, Inc.|Polillo|Quezon|4.32|4.19|14.717,121.949|{D}
Siquijor|vis|Larena diesel|Oil|Total Power, Inc.|Larena|Siquijor|6.4||9.245,123.594|{O}
Siquijor|vis|Lazi diesel|Oil|Total Power, Inc.|Lazi|Siquijor|4.5|3.6|9.129,123.636|{D}
Siquijor|vis|Candanay diesel|Oil|Total Power, Inc.|Siquijor|Siquijor|4.4||9.214,123.515|{O}
Camotes|vis|Poro diesel|Oil|Camotes Island Power Generation Corporation|Poro|Cebu|7.12|6.41|10.629,124.409|DOE off-grid list, December 2024
Semirara and Caluya|vis|Semirara Wind|Wind|DMCI Power Corporation|Caluya|Antique|12.5||12.07,121.375|DMCI Holdings website
Semirara and Caluya|vis|Caluya diesel|Oil|National Power Corporation|Caluya|Antique|2.76|2.36|11.931,121.548|{D}
Maripipi|vis|Maripipi diesel|Oil|National Power Corporation|Maripipi|Biliran|1.47|1.01|11.779,124.349|{D}
Basilan|min|Basilan diesel|Oil|National Power Corporation|Isabela City|Basilan|12.84|8.45|6.7,121.97|{D}
Basilan|min|Power Barge 119|Oil|National Power Corporation|Isabela City|Basilan|7.2|3|6.715,121.955|{D}
Basilan|min|Power Barge 108|Oil|National Power Corporation|Isabela City|Basilan|5.4|3|6.71,121.99|{D}
Basilan|min|Kumalarang hydro|Hydro|Basilan Electric Cooperative, Inc.|Lantawan|Basilan|0.68|0.6|6.63,121.87|{D}
Sulu|min|Jolo diesel|Oil|National Power Corporation|Jolo|Sulu|17.54|14.03|6.052,121.002|{D}
Sulu|min|Siasi diesel|Oil|National Power Corporation|Siasi|Sulu|2.84|1.05|5.546,120.814|{D}
Sulu|min|Pangutaran diesel|Oil|National Power Corporation|Pangutaran|Sulu|1.31|0.47|6.315,120.55|{D}
Tawi-Tawi|min|Bongao diesel|Oil|Kaltimex Rural Energy Corporation|Bongao|Tawi-Tawi|8.96|6.67|5.029,119.773|{D}
Tawi-Tawi|min|Sitangkai diesel|Oil|National Power Corporation|Sitangkai|Tawi-Tawi|2.69|1.05|4.661,119.396|{D}
Tawi-Tawi|min|Tandubanak diesel, Sibutu|Oil|National Power Corporation|Sibutu|Tawi-Tawi|1.52|0.93|4.83,119.46|{D}
Zamboanga islands|min|Sacol diesel|Oil|National Power Corporation|Zamboanga City|Zamboanga|0.79|0.45|6.95,122.24|{D}'''

AREAS = '''Masbate|luz|The coal plant is one of only two on DOE’s off-grid list. DMCI’s website gives it 61.9 MW on the island in all.
Palawan|luz|DOE, June 2026: the mainland had 89.7 MW it could count on, against demand of 61.7 MW. DMCI plans a second 15 MW coal unit in Narra.
Busuanga and Coron|luz|
Mindoro|luz|DOE, June 2026: Oriental Mindoro had 76.2 MW against demand of 64.4 MW. Occidental Mindoro had 36 MW contracted against a peak of 26.5 MW.
Catanduanes|luz|DOE said in June 2026 that a new supplier was serving every town. Its plants aren’t in the figures here.
Marinduque|luz|
Romblon, Tablas and Sibuyan|luz|
Batanes|luz|
Polillo|luz|
Siquijor|vis|
Camotes|vis|
Semirara and Caluya|vis|
Maripipi|vis|
Basilan|min|
Sulu|min|
Tawi-Tawi|min|
Zamboanga islands|min|'''

# DOE's totals at 31 March 2026: installed MW, dependable MW
TOTALS = {'luz': (598.051, 492.339), 'vis': (80.399, 69.110), 'min': (121.504, 80.865)}
OWNERS = {'NPC': 'National Power Corporation', 'PSPI': 'Powersource Philippines, Inc.', 'FPIEC': 'FP Island Energy Corporation', 'SREC': 'Sabang Renewable Energy Corporation',
          'ROMELCO': 'Romblon Electric Cooperative', 'ANTECO': 'Antique Electric Cooperative', 'NEA': 'National Electrification Administration', 'MERALCO': 'Meralco',
          'ASELCO': 'Agusan del Sur Electric Cooperative', 'SOLECO': 'Southern Leyte Electric Cooperative', 'CEBECO II': 'Cebu II Electric Cooperative',
          'ZAMELCO II': 'Zambales II Electric Cooperative', 'QUEZELCO II': 'Quezon II Electric Cooperative', 'LGU': 'Batangas City government', 'UNDP': 'UNDP Dreams programme'}
MICRO = '''vis|Malalison Island|Culasi|Antique|Solar and diesel|running|ANTECO|50|54||173|178|11.4129,122.0174
min|Getsemane|Bayugan City|Agusan del Sur|Micro hydro|running|ASELCO|||30||73|8.7555,125.7510
luz|Haponan Island|Caramoan|Camarines Sur|Solar and diesel|running|FPIEC|107|104||232|126|13.8385,123.8403
luz|Lahuy Island|Caramoan|Camarines Sur|Solar and diesel|running|FPIEC|250|468||232|870|13.9106,123.8152
luz|Quinalasag Island|Garchitorena|Camarines Sur|Solar and diesel|running|FPIEC|404|585||232|1314|13.9181,123.6405
luz|Verde Island|Batangas City|Batangas|Solar|running|LGU|31|||192||13.5464,121.0893
luz|Cagbalete Island|Mauban|Quezon|Solar and diesel|running|MERALCO|2800|1000||6690|1192|14.2606,121.8242
luz|Cagbalete Island, earlier system|Mauban|Quezon|Solar and diesel|running|MERALCO|57|60||143||14.2602,121.8237
vis|Higatangan Island|Naval|Biliran|Solar and diesel|running|NEA|50|50||20||11.4776,124.4827
min|Dalupan|Don Marcelino|Davao Occidental|Micro hydro|running|NEA|||25|||6.1056,125.6510
min|Lanawan|Tabuan-Lasa|Basilan|Diesel|running|NPC||150|||1159|6.3187,121.9241
min|Sulloh|Tabuan-Lasa|Basilan|Diesel|running|NPC||150|||302|6.4237,122.0324
min|Santa Barbara|Zamboanga City|Zamboanga|Diesel|running|NPC||10||||6.9037,122.0819
min|Tumalutab|Zamboanga City|Zamboanga|Diesel|running|NPC||40|||800|6.9541,122.3281
min|Tigtabon|Zamboanga City|Zamboanga|Diesel|running|NPC||108|||1146|6.8928,122.1674
min|Pangapuyan|Zamboanga City|Zamboanga|Diesel|running|NPC||13|||169|6.9171,122.1830
min|Manalipa|Zamboanga City|Zamboanga|Diesel|running|NPC||50|||585|6.8907,122.2747
vis|Cinco, Rama and Cagutsan|Catbalogan City|Samar|Diesel|running|NPC||425|||805|11.8249,124.6948
vis|Buluan|Catbalogan City|Samar|Diesel|running|NPC||80|||178|11.8181,124.7389
vis|Bagongon and Mombon|Catbalogan City|Samar|Diesel|running|NPC||360|||372|11.8063,124.7024
vis|Alcazar and nearby|Tarangnan|Samar|Diesel|running|NPC||311|||1054|11.9074,124.6474
vis|Buenavista and Takut|Santo Niño|Samar|Diesel|running|NPC||515|||646|11.9048,124.4619
vis|Ilijan|Santo Niño|Samar|Diesel|running|NPC||120|||226|11.8932,124.4177
vis|Cabunga-an|Santo Niño|Samar|Diesel|running|NPC||120|||259|11.8854,124.4430
vis|Kirikite and Magsaysay|Almagro|Samar|Diesel|running|NPC||140|||223|11.9488,124.3676
vis|Lunang and nearby|Almagro|Samar|Diesel|running|NPC||220|||388|11.9239,124.3193
vis|Bacjao and nearby|Almagro|Samar|Diesel|running|NPC||405|||730|11.9453,124.3356
vis|Biasong and Imelda|Almagro|Samar|Diesel|running|NPC||120|||327|11.9257,124.2915
vis|Guiwanon|Nueva Valencia|Guimaras|Diesel|running|NPC||116|||497|10.3924,122.6055
vis|Batbatan Island|Culasi|Antique|Diesel|running|NPC||200|||739|11.4641,121.9154
vis|Sibolo|Caluya|Antique|Diesel|running|NPC||118|||330|12.0980,121.5764
luz|Malasin and nearby|Maconacon and Divilacan|Isabela|Diesel|running|NPC||1200|||2416|17.3852,122.2357
luz|Minabel|Calayan|Cagayan|Diesel|running|NPC||195|||429|18.9887,121.8848
luz|Balatubat and Naguilian|Calayan|Cagayan|Diesel|running|NPC||393|||864|18.9028,121.8702
vis|Malapascua Island|Daanbantayan|Cebu|Diesel|running|CEBECO II||2000|||1344|11.3423,124.1133
luz|Binluan|Liminangcong, Taytay|Palawan|Solar and diesel|running|PSFI|16|33||96||10.9263,119.3597
luz|Candawaga|Rizal|Palawan|Diesel|running|PSPI||1055|||2063|8.8786,117.5056
luz|Liminangcong|Taytay|Palawan|Diesel|running|PSPI||1450|||1134|11.0075,119.3062
luz|Dumaran town|Dumaran|Palawan|Solar and diesel|running|PSPI|200|216||351|331|10.5062,119.7777
luz|Manamoc|Cuyo|Palawan|Diesel|running|PSPI||486|||560|11.3098,120.6738
luz|Port Barton|San Vicente|Palawan|Diesel|running|PSPI||1550|||900|10.4086,119.1828
min|Balut Island and nearby|Sarangani|Davao Occidental|Diesel|running|PSPI||950|||3570|5.4171,125.4283
luz|Romblon Island wind|Romblon|Romblon|Wind|running|ROMELCO|||300|||12.5713,122.2630
luz|Alad Island|Romblon|Romblon|Biomass|running|ROMELCO|||22||41|12.6216,122.2571
luz|Sibuyan Island, Cantingas|San Fernando|Romblon|Mini hydro|running|ROMELCO|||1350||11673|12.3278,122.5797
luz|Cobrador Island|Romblon|Romblon|Solar and diesel|running|ROMELCO|30|15||180|244|12.6637,122.2304
vis|Catmon|Saint Bernard|Southern Leyte|Pico hydro|running|SOLECO|||||24|10.3530,125.1063
luz|Sabang, Cabayugan|Puerto Princesa City|Palawan|Solar and diesel|running|SREC|1400|1200||1040|769|10.1514,118.8741
luz|Saologon|Brooke’s Point|Palawan|Micro hydro|running|UNDP|||40|||8.7031,117.7312
luz|Several sites|Oriental Mindoro|Oriental Mindoro|Solar|running|UNDP|34.2|||652||13.3983,121.1410
vis|Panpanan I|San Remigio|Antique|Micro hydro|running|UNDP|||25|||10.8945,122.0976
luz|Magsaysay|Cagayancillo|Palawan|Solar|running|UNDP|41.9|||235.9||9.6083,121.0117
luz|Katablangan|Conner|Apayao|Micro hydro|running|UNDP|||7|||17.7107,121.1538
vis|Guinob-an|Lawaan|Eastern Samar|Mini hydro|running|UNDP|||1000|||11.1494,125.2710
vis|Agbobolo|Ajuy|Iloilo|Micro hydro|running|UNDP|||45|||11.1780,122.9461
luz|Burdeos|Burdeos|Quezon|Solar|running|UNDP|42.8|||||14.9394,121.9627
luz|Apurawan|Aborlan|Palawan|Solar|running|UNDP|29.3|||||9.6385,118.3535
vis|Pamilacan Island|Baclayon|Bohol|Solar and diesel|running|UNDP|39|||||9.4936,123.9245
luz|Old Baliwet|San Marcelino|Zambales|Solar|running|ZAMELCO II|76|||414||15.0350,120.2373
luz|Bebeladan|El Nido|Palawan|Solar and diesel|building|ARC|365|168||411|435|11.0643,119.3316
luz|Binga|San Vicente|Palawan|Solar and diesel|building|ARC|302|168||275|351|10.7413,119.3445
luz|Caruray, second site|San Vicente|Palawan|Solar and diesel|building|ARC|151|83||193||10.3543,118.98
luz|Caruray, first site|San Vicente|Palawan|Solar and diesel|building|ARC|365|168||411|980|10.295,119.0221
luz|Silanga|Taytay|Palawan|Solar and diesel|building|ARC|227|112||226||11.0207,119.5645
luz|Bantulan|Taytay|Palawan|Solar and diesel|building|ARC|151|83||193|773|10.7311,119.5875
luz|Alacalian|Taytay|Palawan|Solar and diesel|building|ARC|365|224||411|631|10.7198,119.4145
luz|Latud|Rizal|Palawan|Solar and diesel|building|ARC|151|83||193|560|8.6554,117.3088
luz|Canipaan|Rizal|Palawan|Solar and diesel|building|ARC|227|112||226|645|8.5682,117.2808
luz|Taburi, second site|Rizal|Palawan|Solar and diesel|building|ARC|151|83||193||8.7026,117.4487
luz|Taburi, first site|Rizal|Palawan|Solar and diesel|building|ARC|365|224||411|1400|8.7098,117.3465
luz|Calatagbak|Quezon|Palawan|Solar and diesel|building|ARC|227|112||226|381|9.2523,118.1186
luz|Taratak|Bataraza|Palawan|Solar and diesel|building|ARC|227|112||226|426|8.5341,117.3736
luz|Sarong|Bataraza|Palawan|Solar and diesel|building|ARC|151|112||193|448|8.5496,117.5063
luz|Bohol|Dumaran|Palawan|Solar and diesel|building|ARC|227|112||226||10.4905,119.8986
luz|Santo Tomas|Dumaran|Palawan|Solar and diesel|building|ARC|151|83||193|678|10.5138,119.8147
luz|Cabungalunan|Burdeos|Quezon|Solar and diesel|building|QUEZELCO II||||||14.9532,121.9932
luz|Bulalacao|Coron|Palawan|Solar and diesel|awarded|ARC II|304|224||500|572|11.7494,120.1603
luz|Panlaitan|Busuanga|Palawan|Solar and diesel|awarded|ARC II|403|322||768|809|12.1203,119.8486
luz|Calasag and Catep|Dumaran|Palawan|Solar and diesel|awarded|ARC II|216|112||195|281|10.4597,119.8595
luz|Bacao and San Juan|Dumaran|Palawan|Solar and diesel|awarded|ARC II|411|168||417|558|10.4561,119.7942
luz|Rizal|Burdeos|Quezon|Solar and diesel|awarded|ARC II|320|112||319.7|472|15.0531,121.9458
luz|Carlagan|Burdeos|Quezon|Solar and diesel|awarded|ARC II|320|112||319.7|548|14.9758,122.0431
vis|Gibitngil|Medellin|Cebu|Solar and diesel|awarded|ARC II|411|168||417|568|11.1784,123.9228
vis|Carnaza|Daanbantayan|Cebu|Solar and diesel|awarded|ARC II|411|224||417|679|11.5147,124.0982'''
