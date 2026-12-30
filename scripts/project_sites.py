"""Planned projects, running plants and company groups, as plain lists.

Project rows:  name | type | company | town(s) | province | MW | target year | lat,lon (optional)
Running rows:  name | type | operator | town | province | MW | lat,lon (optional, "=" keeps the position in stations_base.json)
RUN_MORE rows: grid | name | type | operator | town | province | MW | lat,lon | source

LC, VC, MC  committed projects in Luzon, Visayas and Mindanao
LI, VI, MI  indicative projects in Luzon, Visayas and Mindanao
RUN_LUZ     running plants in Luzon, DOE list at 30 September 2026
OPS         operators of the Visayas and Mindanao plants, matched by hand
GROUPS      parent groups, matched by hand from words in the company name ("=" means the whole name)
"""
LC='''Atimonan One, units 1 and 2|Coal|Atimonan One Energy Inc.|Atimonan|Quezon|1200|2030
Mariveles, units 5 and 6|Coal|Mariveles Power Generation Corporation|Mariveles|Bataan|600|2029|14.435,120.56
Masinloc, units 4 and 5|Coal|Masinloc Power Co. Ltd.|Masinloc|Zambales|700|2026|15.57,119.93
Batangas Combined Cycle, phase 2|Natural gas|Excellent Energy Resources Inc.|Batangas City|Batangas|450|2028|13.645,121.055
Energy World gas plant|Natural gas|Energy World Corporation|Pagbilao|Quezon|650|TBD|13.905,121.735
Atimonan Solar|Solar|Bolo Renewable Energy Corp.|Atimonan|Quezon|50|2027
Ultra Solar|Solar|Bolo Renewable Energy Corp.|Padre Burgos and Atimonan|Quezon|68|2027|13.93,121.82
Bay 1 Floating Solar|Solar|Newasia Power Energy Corp.|Laguna de Bay|Laguna|72|2027|14.215,121.27
Bay 2 Floating Solar|Solar|NortesolIV, Inc.|Laguna de Bay|Laguna|72|2027|14.225,121.29
Cabuyao 1 Floating Solar|Solar|Nortesol II Inc.|Laguna de Bay|Laguna|72|2027|14.28,121.155
Cabuyao 2 Floating Solar|Solar|Nortesol Incorporated|Laguna de Bay|Laguna|72|2027|14.29,121.17
Cabuyao 3 Floating Solar|Solar|NortesolIV, Inc.|Laguna de Bay|Laguna|72|2027|14.30,121.185
Cabuyao 4 Floating Solar|Solar|Newasia Power Energy Corp.|Laguna de Bay|Laguna|72|2027|14.27,121.17
Cabuyao 5 Floating Solar|Solar|Newasia Power Energy II Corp.|Laguna de Bay|Laguna|72|2027|14.28,121.19
Calamba Floating Solar|Solar|Nortesol Incorporated|Laguna de Bay|Laguna|72|2027|14.235,121.195
Sta. Rosa Floating Solar|Solar|Newasia Power Energy II Corp.|Laguna de Bay|Laguna|72|2027|14.32,121.14
Victoria 1 Floating Solar|Solar|NortesolIV, Inc.|Laguna de Bay|Laguna|72|2027|14.25,121.32
Binalonan Solar|Solar|Citicore Solar Pangasinan 2, Inc.|Binalonan and Sison|Pangasinan|80.1|2026
Bolbok 1 to 5 Solar|Solar|Citicore Renewable Energy Corporation|Tuy|Batangas|575|2026-2029
Lumbangan Solar|Solar|Citicore Solar Batangas 1, Inc.|Tuy|Batangas|90|2026|14.03,120.71
Luntal Solar|Solar|Citicore Solar Batangas 1, Inc.|Tuy|Batangas|50.1|2026|14.0,120.75
Magahis Solar|Solar|Tuy Solar Power Corporation|Tuy|Batangas|170|2026|14.05,120.75
Botolan Solar PV|Solar|Iligansolar, Inc.|Botolan|Zambales|40|2029
Bugallon Solar|Solar|Bugallon Green Energy Corporation|Bugallon|Pangasinan|548.96|2026
Capantolan Solar|Solar|Pacific Impact Energy Corp.|Sual|Pangasinan|42|2026
Cauayan Solar, phases 1 and 2|Solar|SMC Global Light and Power Corp.|Cauayan and Naguilian|Isabela|900|2027-2028
Currimao Solar|Solar|Northern Sun Power, Inc.|Currimao and Paoay|Ilocos Norte|190|2029
Taysan ground-mounted solar|Solar|Wyn Power Corporation|Taysan|Batangas|50|2026
Giga Ace 8 Solar|Solar|Giga Ace 8, Inc.|Palauig|Zambales|237.6|2027
Isabela Ground Mounted Solar|Solar|San Ignacio Energy Resources Development Corporation|Ilagan|Isabela|336.96|2026-2027
Isabela Solar, seven phases|Solar|Citicore Renewable Energy Corporation|Cordon and Diadi|Isabela|340|2028-2029
Ixus Bugallon Solar|Solar|Ixus Solar Energy Corp.|Bugallon|Pangasinan|274.74|2027|15.93,120.2
Labrador Solar|Solar|Labrador Green Energy Corp.|Labrador|Pangasinan|120|2026
Libmanan Solar|Solar|Green PV Energy Corporation|Libmanan|Camarines Sur|49.9|2027
Linglingay Solar|Solar|Linglingay Power Corporation|Gamu|Isabela|70.14|2026
Macabebe Floating Solar|Solar|Newasia Power Energy III Corp.|Macabebe|Pampanga|95|2027
Magat Floating Solar|Solar|SN Aboitiz Power-Magat, Inc.|Ramon|Isabela|50|2027|16.84,121.44
NKS One Floating Solar, two phases|Solar|NKS Solar One Inc.|Lumban and Cavinti|Laguna|137|2027-2028|14.29,121.51
Nueva Era Solar|Solar|One Ilocos Norte Energy Corporation|Nueva Era and Banna|Ilocos Norte|87.5|2028
Opus Solar|Solar|Opus Solar Energy Corp.|Paoay|Ilocos Norte|149.95|2026
Pagbilao 1 to 4 Solar|Solar|Citicore Solar Quezon, Inc.|Pagbilao|Quezon|272.5|2026-2029
PAVI Green Naga Solar|Solar|PAVI Green Camsur Energy, Inc.|Naga|Camarines Sur|40.4|2026
San Marcelino Floating Solar|Solar|Northern Sun Radiance Inc.|San Marcelino|Zambales|130|2028
San Pablo Solar, two phases|Solar|Solar Valley Energy Solutions Inc.|San Pablo|Isabela|129.4|2026
San Vicente Solar|Solar|Citadel Energy Corporation|San Vicente|Camarines Norte|140|2028
Sapang Balen Solar 1|Solar|Magalang Mabalacat Solar Power Corporation|Mabalacat|Pampanga|158.4|2027
Sapang Balen Solar 2|Solar|Sapang Balen Solar Sustainable Energy Corp.|Mabalacat, Magalang and Concepcion|Pampanga|246.6|2026|15.26,120.63
Sapang Balen Solar 2 North, two phases|Solar|Sapang Balen Solar Sustainable Energy Corp.|Mabalacat and Magalang|Pampanga|160|2029|15.23,120.67
Sta. Barbara 1 Solar|Solar|Citicore Solar Pangasinan, Inc.|Santa Barbara|Pangasinan|90|2026
Talingaan-Laoag Solar|Solar|North Luzon Green Power, Inc.|Laoag|Ilocos Norte|100|2028
Talugtug Solar|Solar|Talugtug Renewables Inc.|Talugtug|Nueva Ecija|99.98|2026
Terra Solar, all phases|Solar|Terra Solar Philippines, Inc.|Gapan, General Tinio, Penaranda and San Miguel|Nueva Ecija|2500|2026|15.28,121.02
Pasuquin-Burgos Solar|Solar|Nanchao Renewable Energy Corp.|Pasuquin and Burgos|Ilocos Norte|49|2026
Angat Solar, two phases|Solar|SMC Global Light and Power Corp.|Norzagaray and Dona Remedios Trinidad|Bulacan|1040|2028-2029|14.95,121.12
Wawa Pumped Storage 1|Hydro|Olympia Violago Water & Power, Inc.|Rodriguez|Rizal|600|2030|14.74,121.2
Kapangan Hydro|Hydro|Cordillera Hydro Electric Power Corporation|Kapangan and Kibungan|Benguet|60|2027
Alabat Wind|Wind|Alabat Wind Power Corporation|Alabat|Quezon|62.4|2026
Quezon Wind, phase 1|Wind|Atimonan Windkraft Corporation|Atimonan and Mauban|Quezon|100|2029|14.05,121.85
Talim Wind|Wind|Island Wind Energy Corp.|Binangonan and Cardona|Rizal|218.75|2027|14.34,121.23
Balaoi and Caunayan Wind|Wind|Bayog Wind Power Corp.|Pagudpud|Ilocos Norte|160|2027|18.61,120.84
Bataan-Zambales CW Wind|Wind|Citicore Wind Energy Corporation|Dinalupihan, Hermosa and Subic|Bataan|100|2029
Calabanga Wind|Wind|Envision Energy Philippines Corporation|Calabanga|Camarines Sur|200|2029
Camarines Sur CW Wind|Wind|Citicore Wind Energy Corporation|Bombon and Calabanga|Camarines Sur|50|2026
Camarines Sur Wind|Wind|Cornerstone Energy Development Inc.|Libmanan|Camarines Sur|50|2026|13.66,123.02
Caparispisan II Wind|Wind|Amihan Renewable Energy Corp.|Pagudpud|Ilocos Norte|70|2026|18.59,120.8
Ilosong Wind|Wind|Ilosong Wind Corp.|Gumaca, Lopez, Plaridel, Atimonan and Unisan|Quezon|512|2029
Kalayaan 2 Wind|Wind|Laguna Wind Energy Corp.|Kalayaan, Paete and Mauban|Laguna|100.8|2026|14.35,121.53
Pagsanjan Wind|Wind|Envision Energy Philippines Corporation|Pagsanjan, Lumban, Cavinti and Luisiana|Laguna|200|2028|14.24,121.52
Pangasinan CW 2 Wind|Wind|Citicore Wind Energy Corporation|Sual and Labrador|Pangasinan|80|2029|16.04,120.09
Presentacion 2 Wind|Wind|Wind Renewable Energy Corporation|Presentacion|Camarines Sur|64|2027
Quezon North Wind|Wind|Giga Ace 6, Inc.|Pangil, Paete, Pakil, Real and Mauban|Laguna|230|2027|14.43,121.53
Quezon Wind, two phases|Wind|Quezon Wind Energy Corp.|Real, General Nakar and Tanay|Quezon|808|2027-2028|14.65,121.52
San Nicolas Wind|Wind|San Nicolas Wind Corp.|San Nicolas|Pangasinan|200|2028
Sembrano Wind|Wind|Sembrano Wind Power Corp.|Pililla, Mabitac and Pakil|Rizal|93.75|2026|14.44,121.38
Sorsogon 2 Wind|Wind|Econergy Renewable Power Philippines Inc.|Juban and Magallanes|Sorsogon|200|2027
South Eastern Wind|Wind|Econergy Renewable Power Philippines Inc.|Casiguran, Barcelona and Gubat|Sorsogon|49.99|2026
Tanay Wind|Wind|Alternergy Tanay Wind Corporation|Tanay and Antipolo|Rizal|128|2026
Tayabas North Wind|Wind|CleanTech Global Renewables, Inc.|Tayabas|Quezon|144|2028'''
VC='''Palm Concepcion, unit 2|Coal|Palm Concepcion Power Corporation|Concepcion|Iloilo|135|2030|11.19,123.115
Therma Visayas expansion|Coal|Therma Visayas, Inc.|Toledo|Cebu|169|2028|10.345,123.605
Vista Alegre Solar|Solar|Amatera Renewable Energy Corporation|Bacolod|Negros Occidental|50.1|2026
Bacolod Solar|Solar|Negros PH Solar Inc.|Bacolod|Negros Occidental|117.1|2026|10.63,122.99
San Isidro Solar, two phases|Solar|San Isidro Solar Power Corp.|San Isidro|Leyte|224|2026|11.38,124.36
Cadiz City Solar|Solar|Puente Al Sol, Inc.|Cadiz|Negros Occidental|96|2026
Luca Solar|Solar|Apolaki Eight Inc.|Ajuy|Iloilo|40|2026
Viejo Iloilo Solar|Solar|JICA Power and Development Corporation|Barotac Viejo|Iloilo|158.4|2028
Barotac Viejo Solar|Solar|Magallanes Solar Energy Corp.|Barotac Viejo|Iloilo|67|2027|11.06,122.83
Earthlight San Fernando Barotac Viejo Solar, phase 2|Solar|Joy-Nostalg Solaris Incorporated|Barotac Viejo|Iloilo|55.5|2029|11.08,122.88
Zamboanguita Solar|Solar|Zamboanguita Solar Power Corp.|Zamboanguita and Siaton|Negros Oriental|50|2027
Ilog Solar|Solar||Ilog|Negros Occidental|140.1|2028
Daanbantayan Solar|Solar||Daanbantayan|Cebu|150|2028-2029
Gemini Wind|Wind|Gemini Wind Energy Corp.|San Isidro and Calbayog|Northern Samar|304|2026
Iloilo CW 1 Wind|Wind||San Miguel, Oton and Tigbauan|Iloilo|152|2026|10.76,122.42
Bago Wind|Wind||Bago|Negros Occidental|150|2028
Cauayan Wind|Wind|Envision Energy Philippines Corporation|Cauayan|Negros Occidental|200|2027
Alegria Wind|Wind|MC Project Solutions Inc.|Alegria|Cebu|100|2028'''
MC='''FDC Misamis, two new units|Coal|FDC Misamis Power Corporation|Villanueva|Misamis Oriental|270|2027 and TBD|8.565,124.755
Sangali Diesel, two phases|Oil|Malita Power Inc.|Zamboanga|Zamboanga|56|2026|7.08,122.2
Malita Solar, four phases|Solar|SMC Global Light and Power Corp.|Malita|Davao Occidental|285|2026-2027
Tantangan Solar|Solar|Apolaki Seven Inc.|Tantangan|South Cotabato|80|2026'''
LI='''H & WB coal plant, two units|Coal|H & WB Asia Pacific (PTE LTD) Corporation|Jose Panganiban|Camarines Norte|700|TBD
SRPGC coal plant, two units|Coal|St. Raphael Power Generation Corporation|Calaca|Batangas|700|TBD|13.94,120.8
San Francisco gas plant|Natural gas|Quezon Power (Philippines) Limited Co.|Mauban|Quezon|1200|2028
Luna LNG gas plant|Natural gas|Global Luzon Energy Development Corporation|Luna|La Union|1128|2030
GNPower Sisiman LNG gas plant|Natural gas|GNPower Ltd. Co.|Mariveles|Bataan|1200|2029|14.42,120.52
VIRES floating gas plant|Natural gas|VIRES Energy Corporation|Batangas City|Batangas|450|2030|13.68,121.02
Santa Maria gas plant|Natural gas|First Gen EcoPower Solutions Inc.|Batangas City|Batangas|1260|TBD|13.775,121.04
Labo Geothermal|Geothermal|Philippine Geothermal Production Company, Inc.|Labo|Camarines Norte|105|2031
Kalinga Geothermal|Geothermal|Aragorn Power and Energy Corporation|Pasil, Lubuagan and Tinglayan|Kalinga|120|2032|17.36,121.13
Alimit Hydro|Hydro|SN Aboitiz Power-Ifugao, Inc.|Lagawe|Ifugao|120|2030
Alimit Pumped Storage|Hydro|SN Aboitiz Power-Ifugao, Inc.|Lagawe and Mayoyao|Ifugao|250|2030|16.9,121.2
Chico Hydro|Hydro|San Lorenzo Ruiz Piat Energy and Water, Inc.|Tabuk|Kalinga|150|2030
Dingalan Pumped Storage|Hydro|Strategic Power Development Corp.|Dingalan|Aurora|500|2030
Gened 1 Hydro|Hydro|Pan Pacific Renewable Power Phils. Corp.|Pudtol|Apayao|150|2030
Gened 2 Hydro|Hydro|Pan Pacific Renewable Power Phils. Corp.|Kabugao|Apayao|250|2030
Maton Pumped Storage|Hydro|Pan Pacific Renewable Power Phils. Corp.|Pudtol and Kabugao|Apayao|2000|2031|18.12,121.3
Kibungan Pumped Storage|Hydro|Coheco Badeo Corporation|Kibungan|Benguet|500|2030
Pakil Pumped Storage|Hydro|Ahunan Power, Inc.|Pakil|Laguna|1400|2030
San Roque Pumped Storage, three plants|Hydro|Strategic Power Development Corp.|Itogon|Benguet|1400|2032|16.2,120.71
CSFirst Green Infanta Solar|Solar|CSFirst Green Agri-Industrial Development, Inc.|Infanta and Mabini|Pangasinan|180.5|2026
Aguilar Solar|Solar|Ixus Solar Energy Corp.|Aguilar|Pangasinan|225|2026
Lucanin Solar|Solar|Lucanin Solar Inc.|Mariveles|Bataan|178.7|2026|14.46,120.57
Titan I Solar, two phases|Solar|Apolaki Two Inc.|Pantabangan|Nueva Ecija|480|2026-2027
SolarAce3 Solar|Solar|SolarAce3 Energy Corp.|Buguey|Cagayan|206.5|2026
CSFirst Green Dasol Solar|Solar|CSFirst Green Agri-Industrial Development, Inc.|Dasol|Pangasinan|140.4|2026
AC Laguna Floating Solar|Solar|AC Laguna Solar, Inc.|Laguna de Bay|Laguna|210|2027|14.36,121.17
AC Subic Floating Solar|Solar|AC Subic Solar, Inc.|Laguna de Bay|Laguna|210|2027|14.38,121.2
SolarAce4 Floating Solar|Solar|SolarAce4 Energy Corp.|Laguna de Bay|Laguna|104.9|2027|14.33,121.18
Ingrid2 Floating Solar|Solar|Ingrid2 Power Corp.|Laguna de Bay|Laguna|104.9|2027|14.35,121.3
GigaWind1 Floating Solar|Solar|GigaWind1 Inc.|Laguna de Bay|Laguna|209.7|2028|14.33,121.3
Laguna Lake-Los Banos Solar|Solar|5 Barracuda Energy Corp.|Laguna de Bay|Laguna|125|2027|14.2,121.23
Radius Solar|Solar|Radius Solar Energy Corp.|Laguna de Bay|Laguna|125|2027|14.23,121.25
Infanta 1 Solar|Solar|Tera Renewables 3 Corp.|Infanta|Pangasinan|140.9|2027|15.83,119.92
Infanta 2 Solar|Solar|Tera Renewables 4 Corp.|Infanta|Pangasinan|147.8|2027|15.85,119.95
Cabiao Solar|Solar|North Luzon Natural Energy, Inc.|Cabiao|Nueva Ecija|261|2027
Palayan Solar|Solar||Palayan|Nueva Ecija|136.5|2027
Fortune Lal-lo Solar|Solar||Lal-lo|Cagayan|113.7|2027
Burgos 1 and 2 Solar|Solar|Linang Energy Corp. and Liwanag Energy Corp.|Burgos|Pangasinan|387.5|2027|16.05,119.88
GIGASOL1 Solar|Solar|GIGASOL1, Inc.|Botolan|Zambales|185.9|2027|15.3,120.05
Mapanuepe Floating Solar|Solar|Infineum 4 Energy Inc.|San Marcelino|Zambales|317.9|2027|14.98,120.28
Minalabac 1 Solar|Solar|Tera Renewables 10 Corp.|Minalabac|Camarines Sur|268.1|2027
San Roque Solar|Solar|Nueva Tierra Energy Corp.|San Manuel and San Nicolas|Pangasinan|152|2027|16.12,120.7
Villasis-Malasiqui 1 Solar|Solar|Tera Renewables 9 Corp.|Villasis and Malasiqui|Pangasinan|443.4|2028
Labrador 1 Solar|Solar|Tera Renewables 7 Corp.|Labrador|Pangasinan|333.4|2028|16.0,120.15
Paoay Floating Solar|Solar|Amara Solar Power Corp.|Paoay|Ilocos Norte|112.5|2028|18.12,120.54
Sison Solar|Solar|Giga Ace 14, Inc.|Sison|Pangasinan|216|2028
Tayabas Solar|Solar||Tayabas|Quezon|161|2028
Olongapo Solar|Solar||Olongapo|Zambales|128|2028
Pagbilao Solar|Solar||Pagbilao|Quezon|336|2028|13.99,121.69
Libag Sur Solar|Solar||Tuguegarao|Cagayan|422.4|2028
Pantabangan Floating Solar|Solar|Fuego Renewable Energy Corp.|Pantabangan|Nueva Ecija|464|2028|15.85,121.13
Suncastle Baao Solar|Solar|Suncastle Energy Resources Inc.|Baao and Bula|Camarines Sur|495|2028
Dasol 1 Solar|Solar|Ingrid4 Power Corp.|Dasol|Pangasinan|179.2|2029|15.97,119.9
Burgos Dasol Solar|Solar||Burgos and Dasol|Pangasinan|343.7|2029|16.02,119.88
Tinang Tarlac Solar|Solar|Luzon Alternative Energy Sources, Inc.|Concepcion|Tarlac|217.2|2029
Iguig Solar|Solar|Luzon Cleanergy, Inc.|Iguig|Cagayan|121|2029
San Luis Solar|Solar|Freya Renewables Inc.|San Luis|Aurora|191.3|2029
Cambitala Solar|Solar|Cleanergy 2 Power Inc.|Pantabangan|Nueva Ecija|185.6|2029|15.78,121.17
SolarAce2 Solar|Solar|SolarAce2 Energy Corp.|Botolan|Zambales|120.3|2029|15.26,120.03
Cawag Solar|Solar|Northern Palawan Power Generation Corporation|Subic|Zambales|120.6|TBD
Tayabas South Wind|Wind|CleanTech Global Renewables, Inc.|Tayabas and Pagbilao|Quezon|187.2|2026|14.0,121.62
Sorsogon Wind|Wind|Solus Wind Energy Corp.|Matnog, Bulan, Irosin and Magdalena|Sorsogon|400|2026
Ilocos Sur Wind|Wind|TOTALPower, Inc.|Narvacan, Santa and Bantay|Ilocos Sur|100|2026
Panda Wind|Wind|Barracuda Energy Corp.|Pililla, Jala-Jala, Mabitac and Pangil|Rizal|150|2027|14.4,121.35
Koala Wind|Wind|Barracuda Energy Corp.|Pakil and Jala-Jala|Laguna|150|TBD|14.36,121.33
San Miguel Bay Wind (Sitex)|Wind|Sitex Windkraft Corporation|San Miguel Bay, offshore|Camarines Sur|600|2027|13.98,123.15
San Miguel Bay Wind (ACX3)|Wind|ACX3 Capital Holdings Inc.|San Miguel Bay, offshore|Camarines Sur|500|2028|14.1,123.17
San Miguel Bay Offshore Wind|Wind|CI NMF (PH) Corp.|San Miguel Bay, offshore|Camarines Sur|1000|2028|14.0,123.22
Camarines Sur Wind (Upward)|Wind|Upward Wind Energy Corp.|Site not named|Camarines Sur|500|2027|13.8,123.45
Camarines Norte Wind|Wind|Mirus Wind Energy Corp.|Capalonga and Jose Panganiban|Camarines Norte|250|2027
Dalupiri Island Wind|Wind|Itbayat Island UPC Asia Corporation|Calayan|Cagayan|300|2027|19.07,121.22
Diwata 2 Wind|Wind|Nivos Wind Energy Corp.|General Nakar and Real|Quezon|500|2027|14.8,121.55
Mauban Offshore Wind|Wind||Off Mauban|Quezon|100|2027|14.25,121.85
Mauban Onshore Wind|Wind||Mauban|Quezon|260|2030|14.17,121.7
Aurora Offshore Wind|Wind|Galea Offshore Wind Corp.|Off Aurora|Aurora|600|2027|15.6,121.75
Pasacao-San Fernando Wind|Wind|Apolaki One Inc.|Pasacao, San Fernando, Minalabac and Bula|Camarines Sur|300|2027|13.52,123.12
Prieto Diaz Wind|Wind|Apolaki Three Inc.|Prieto Diaz, Sorsogon City and Gubat|Sorsogon|150|2027
Mariveles Offshore Wind (Airstream)|Wind|Airstream Renewables Corp.|Off Bataan|Bataan|100|2028|14.36,120.46
Mariveles Offshore Wind (Domhain)|Wind|Domhain Earth Corp.|Off Bataan, Cavite and Batangas|Bataan|1500|2030|14.25,120.42
Silang Maragondon Wind|Wind|Airstream Renewables Corp.|Silang and Maragondon|Cavite|100|2028|14.2,120.9
Kalayaan 4 Wind|Wind|Viento Energy 2 Corp.|Famy, Siniloan, Pangil and Real|Laguna|303.8|2028|14.48,121.5
Dagupan Offshore Wind|Wind|CI NMF (PH) Corp.|Off Pangasinan and La Union|Pangasinan|350|2028|16.2,120.25
Viento Power Wind|Wind|Vientopower, Inc.|Mauban|Quezon|100|2028|14.15,121.74
Ilocos Norte Offshore Wind|Wind|Vent Fort Energy Corp.|Off Ilocos Norte|Ilocos Norte|900|2028|18.45,120.45
Pagudpud I.N. Wind|Wind||Pagudpud|Ilocos Norte|120|2028
Maragondon Wind|Wind|Maragondon Wind Energy Corp.|Maragondon|Cavite|200|2028
Botolan Wind|Wind|Alba Renewables Philippines Corporation|Botolan and Cabangan|Zambales|300|2028|15.2,120.1
Mercedes Offshore Wind|Wind|Airstream Renewables Corp.|Off Camarines Norte|Camarines Norte|100|2029|14.2,123.1
Baao Wind|Wind|The Blue Circle Philippines Cebu Corp.|Baao, Iriga, Ocampo and Bula|Camarines Sur|210.8|2029|13.47,123.4
Balayan Batangas Wind|Wind||Balayan|Batangas|104|2029
Balayan Bay Offshore Wind|Wind|CleanTech Global Renewables, Inc.|Balayan Bay, offshore|Batangas|750|2033|13.82,120.78
Lucena Wind|Wind|ACX3 Capital Holdings Inc.|Lucena, on and offshore|Quezon|475|2029|13.88,121.6
Ilocos Onshore Wind|Wind|wpd Philippines Onshore, Inc.|Abra, Ilocos Norte and Ilocos Sur|Ilocos Sur|400|2029|17.75,120.6
Bicol Wind|Wind|Exa Wind Energy Corp.|Quezon, Camarines Norte and Camarines Sur|Camarines Norte|500|2029|14.02,122.65
Frontera Bay Wind|Wind|Ivisan Windkraft Corporation|Manila Bay, off Bataan and Cavite|Cavite|450|2029|14.42,120.68
Manila Bay Wind|Wind|GigaWind5, Inc.|Off Bataan, Cavite and Batangas|Cavite|1248|2029|14.18,120.52
Bangui 2 Wind|Wind|Luzon Cleanergy Generation, Inc.|Bangui and Dumalneg|Ilocos Norte|132|2029
Mt. Labo Wind|Wind||Labo|Camarines Norte|200|2029|14.03,122.78
Abra-Kalinga Wind|Wind||Abra and Kalinga|Abra|200|2029|17.55,121.0
Bulalacao Two Wind|Wind|The Blue Circle Philippines Mindoro Corp.|Bulalacao|Oriental Mindoro|112|2029|12.36,121.33
Bulalacao One Wind|Wind|Viento Energy 4 Corp.|Bulalacao and Magsaysay|Occidental Mindoro|330|2032|12.37,121.25
Bulalacao Bay Offshore Wind|Wind|Viento Energy 1 Corp.|Off Oriental Mindoro and Antique|Oriental Mindoro|1200|2031|12.3,121.55
Bulalacao Offshore Wind|Wind|Domhain Earth Corp.|Off Oriental Mindoro and Antique|Oriental Mindoro|3100|2033|12.38,121.7
Mindoro Wind|Wind|Echo Wind Power Corp.|San Jose, Bulalacao, Mansalay and Bongabong|Occidental Mindoro|500|2033|12.55,121.25
Mindoro Offshore Wind|Wind|Vortex Offshore Wind Corp.|Off Occidental Mindoro|Occidental Mindoro|1000|2032|12.4,120.9
Garza Offshore Wind|Wind|wpd Philippines, Inc.|Off Occidental Mindoro|Occidental Mindoro|480|2031|12.7,120.65
Lubang and Looc Wind|Wind|ACX3 Capital Holdings Inc.|Lubang and Looc|Occidental Mindoro|800|2031|13.78,120.2
Northern Mindoro Offshore Wind|Wind|BuhaWind Energy Northern Mindoro Corporation|Off Occidental Mindoro and Batangas|Occidental Mindoro|990|2031|13.6,120.5
NOM FL1 Offshore Wind|Wind|Vind Energy Corp.|Off Batangas and Occidental Mindoro|Occidental Mindoro|3038|2031|13.65,120.32
Abra de Ilog Wind|Wind||Abra de Ilog|Occidental Mindoro|375|2031
Burgos 4 Wind|Wind|Energy Development Corporation|Burgos|Ilocos Norte|100|2029|18.5,120.6
Ilocos Wind|Wind|Energy Development Corporation|Burgos and Pasuquin|Ilocos Norte|144|2029|18.42,120.64
Calatagan Offshore Wind (Giga Ace 7)|Wind|Giga Ace 7, Inc.|Off Batangas|Batangas|1024|2029|13.85,120.52
Calatagan Offshore Wind (Domhain)|Wind|Domhain Earth Corp.|Off Batangas and Occidental Mindoro|Batangas|1830|2030|13.75,120.55
Tayabas Bay Wind (ACX3)|Wind|ACX3 Capital Holdings Inc.|Tayabas Bay|Quezon|275|2029|13.78,121.7
Tayabas Bay Wind (Energy Oasis)|Wind|Energy Oasis Generation Corp.|Tayabas Bay|Quezon|500|2033|13.7,121.85
Pagbilao Offshore Wind|Wind|Energy Oasis Generation Corp.|Off Pagbilao|Quezon|300|2033|13.83,121.78
Real Wind, two listings|Wind|Real Wind Energy, Inc.|Real|Quezon|500|2029-2031|14.6,121.6
Real Offshore Wind|Wind|Airstream Renewables Corp.|Off Quezon|Quezon|200|2034|14.7,121.75
Quezon Wind (Triconti)|Wind|Triconti ECC Renewables Corporation|Pagbilao and Atimonan|Quezon|100|2030|14.02,121.74
Capalonga Offshore Wind|Wind||Off Capalonga|Camarines Norte|100|2030|14.4,122.5
Sual Wind|Wind|First Gen Visayas Energy Inc.|Sual, Mabini and Labrador|Pangasinan|100|2030|16.08,120.06
Labrador Wind|Wind|First Gen Visayas Energy Inc.|Labrador|Pangasinan|100|2030|15.98,120.11
Laguna-Quezon Wind|Wind|First Gen Visayas Energy Inc.|Lumban, Cavinti, Sampaloc and Mauban|Laguna|100|2030|14.22,121.6
Laguna Wind|Wind|First Gen Visayas Energy Inc.|Kalayaan, Lumban and Mauban|Laguna|100|2030|14.31,121.57
Laguna-Quezon Onshore Wind|Wind||Laguna and Quezon|Laguna|550|2034|14.27,121.62
Zambales Wind|Wind|First Gen Visayas Energy Inc.|San Antonio and Castillejos|Zambales|100|2030|14.95,120.1
Castillejos Wind|Wind||Castillejos|Zambales|100|2030
Zambales South Wind|Wind|GigaWind1, Inc.|San Felipe, San Narciso and San Marcelino|Zambales|200|2031|15.05,120.12
Haraya Zambales Wind|Wind|Haraya Wind Energy Corporation|Cabangan, Botolan and San Felipe|Zambales|370|2033|15.14,120.13
Lobo Wind|Wind|Amihan Power, Inc.|Lobo, San Juan and Rosario|Batangas|112|2030
Lian Batangas Wind|Wind||Lian|Batangas|112|2033
Dona Remedios Trinidad Wind|Wind|Apolaki Three Inc.|Dona Remedios Trinidad|Bulacan|200|2030|15.02,121.08
Bulacan 1 and 2 Wind|Wind|Cleantech Renewable Energy 50 Corp.|Dona Remedios Trinidad|Bulacan|424.8|2031|15.08,121.13
Nueva Ecija Wind|Wind|First Gen Visayas Energy Inc.|San Jose, Carranglan and Pantabangan|Nueva Ecija|100|2030|15.9,121.05
Nueva Ecija 1 Wind|Wind|First Gen Visayas Energy Inc.|Carranglan, Pantabangan and San Jose|Nueva Ecija|100|2032|15.94,121.08
San Jose Wind|Wind|CI NMF (PH) Corp.|San Jose, Lupao and Carranglan|Nueva Ecija|300|2032|15.88,120.98
East Ecija Wind|Wind|Gigasol4, Inc.|Laur, Gabaldon and General Tinio|Nueva Ecija|420|2032|15.5,121.25
Ombra Wind|Wind|Ombra Wind Energy Corp.|Dingalan, Laur, Gabaldon and General Tinio|Nueva Ecija|312.5|2033|15.4,121.3
Pantabangan Wind|Wind|Freya Renewables Inc.|Pantabangan|Nueva Ecija|156.3|2033|15.82,121.2
Nueva Vizcaya-Nueva Ecija Wind|Wind||Nueva Vizcaya and Nueva Ecija|Nueva Vizcaya|300|2035|16.08,121.0
Bondoc Wind|Wind|Bondoc Wind Corp.|Bondoc peninsula, on and offshore|Quezon|2000|2030|13.35,122.6
Tagkawayan Wind|Wind|Apolaki Three Inc.|Tagkawayan|Quezon|300|2032
Quezon-Camarines Norte Wind|Wind|Arcana Wind Energy Corp.|Guinayangan, Tagkawayan, Santa Elena and Labo|Quezon|400|2033|14.08,122.45
Gumaca-Pitogo Wind|Wind|First Gen Visayas Energy Inc.|Gumaca and Pitogo|Quezon|100|2034|13.85,122.1
Banahaw Wind|Wind|GigaWind4, Inc.|Sariaya and Tayabas|Quezon|247|2032|14.0,121.52
Northern Luzon Offshore Wind|Wind|BuhaWind Energy Northern Luzon Corporation|Off Ilocos Norte|Ilocos Norte|2000|2030|18.68,120.55
Ilocos Norte Onshore and Offshore Wind|Wind|TOTALPower, Inc.|Ilocos Norte, on and offshore|Ilocos Norte|900|2031|18.3,120.5
Ilocos Norte CW Wind|Wind|Citicore Wind Energy Corporation|Vintar, Piddig, Sarrat and Laoag|Ilocos Norte|120|2033|18.2,120.68
132 MW Wind|Wind|Energy Logics Philippines Inc.|Vintar, Bangui and Pasuquin|Ilocos Norte|132.5|2033|18.4,120.72
San Nicolas 1 Wind|Wind|First Gen Visayas Energy Inc.|San Nicolas|Pangasinan|100|2031|16.1,120.8
Pangasinan-Zambales Wind|Wind|First Gen Visayas Energy Inc.|Aguilar, Bugallon, Infanta and Santa Cruz|Pangasinan|100|2033|15.8,120.05
Bagac Bay Wind|Wind|Earth Sol Power Corp.|Bagac, Pilar, Orion and Mariveles|Bataan|500|2031|14.6,120.42
Cavite Offshore Wind (Vind)|Wind|Vind Energy Corp.|Off Cavite|Cavite|994|2031|14.33,120.62
Cavite Offshore Wind (wpd)|Wind|wpd Philippines Inc.|Off Cavite and Batangas|Cavite|540|2031|14.12,120.55
Garchitorena Wind|Wind||Garchitorena|Camarines Sur|304|2032
Claveria Offshore Wind|Wind|Domhain Earth Corp.|Off Ilocos Norte and Cagayan|Cagayan|1600|2032|18.68,121.08
Aparri Bay Wind|Wind|Triconti Southwind Corporation|Aparri Bay|Cagayan|600|2032|18.45,121.65
Cagayan West Offshore Wind|Wind|Giga Ace 12, Inc.|Off Cagayan|Cagayan|1024|2032|18.6,121.35
Basiad Bay Offshore Wind|Wind|Vortex Offshore Wind Corp.|Off Camarines Norte|Camarines Norte|600|2033|14.35,122.3
Pasacao Wind|Wind|Gigasol6, Inc.|Pasacao, Libmanan and Pamplona|Camarines Sur|300|2033|13.58,122.98
Luzon E-1 Offshore Wind|Wind|Fuego Renewable Energy Corp.|Off Sorsogon|Sorsogon|555|2033|13.0,124.3
Gubat Wind|Wind|Envision Energy Philippines Corporation|Casiguran and Gubat|Sorsogon|190|2033|12.92,124.1
Legazpi Albay Wind|Wind||Legazpi|Albay|104|2035'''
VI='''Toledo Power 1B|Coal|Toledo Power Co.|Toledo|Cebu|82|2029|10.41,123.66
Biliran Geothermal|Geothermal||Biliran|Biliran|45|2037|11.52,124.5
Maslog Hydro|Hydro|Iraya Energy Corporation|Maslog|Eastern Samar|40|2028|12.18,125.25
Aklan Pumped Storage|Hydro|Strategic Power Development Corp.|Malay|Aklan|300|2035|11.88,121.92
San Miguel Solar, two listings|Solar|Sunpalo Solar Energy Inc.|San Miguel|Leyte|205|2026 and TBD
Sagay Solar on Water|Solar|Lakesunenergy Inc.|Sagay|Negros Occidental|101.2|2026
Manapla Solar|Solar|Victorias Green Energy Corp.|Manapla|Negros Occidental|120.3|2026
Victorias Solar|Solar|Victorias Green Energy Corp.|Victorias|Negros Occidental|85.9|2026
Ubay Solar (Ubay Solar Corp.)|Solar|Ubay Solar Corp.|Ubay|Bohol|137.5|2026
Ubay Solar (Cleanergy 1)|Solar|Cleanergy 1, Inc.|Ubay|Bohol|138.6|2028|10.02,124.43
ZMW San Vicente Ubay Solar|Solar|ZMW Group Corp.|Ubay|Bohol|200.4|2028|10.08,124.4
San Carlos 2 Solar|Solar|TPC I Corp.|San Carlos|Negros Occidental|49.4|2028
Luna Solar|Solar|South Cleanergy Inc.|Cadiz|Negros Occidental|171.1|2028|10.88,123.25
Cadiz Solar|Solar|Visayas Cleanergy Inc.|Cadiz|Negros Occidental|297|2028|10.86,123.3
Liloan Solar|Solar|Maaraw Renewable Energy Corporation|Liloan|Cebu|266.9|2029
Isabel Solar|Solar|Solar Philippines Visayas Corporation|Kananga and Ormoc|Leyte|68.9|2029|11.1,124.52
Kananga-Ormoc Solar|Solar|Solar Philippines Visayas Corporation|Kananga and Ormoc|Leyte|660|TBD|11.15,124.58
Toledo Alpha Solar|Solar|Freya Renewables Inc.|Toledo|Cebu|149.1|2029
Medellin Solar|Solar|Sinag Solar Power Corporation|Medellin and Daanbantayan|Cebu|303.6|2029
Pulupandan Wind|Wind|FirstMaxpower International Corporation|Pulupandan|Negros Occidental|50|2026
Aklan Wind (Triconti)|Wind|Tri-Conti Elements Corp.|Nabas and Malay|Aklan|75.6|2026
Aklan Wind (First Gen)|Wind|First Gen Visayas Energy Inc.|Ibajay, Tangalan, Makato and Malinao|Aklan|100|2028|11.72,122.25
Ibajay Wind|Wind|The Blue Circle Philippines Mindoro Corp.|Nabas and Ibajay|Aklan|80.6|2027
Malay Wind|Wind|Vent Fort Energy Corp.|Malay and Buruanga|Aklan|500|2028|11.83,121.85
Tanjay Wind|Wind|Inner Channel Wind Power Corp.|Tanjay, Bais, Bayawan and Pamplona|Negros Oriental|45|2027
Guimbal Wind|Wind|Guimbal Wind Energy Corp.|Guimbal, Miagao, Igbaras and Tubungan|Iloilo|200|2027
Ajuy Wind|Wind|Apolaki One Inc.|Ajuy, Barotac Viejo and Lemery|Iloilo|200|2027|11.14,122.95
Lavezares Wind|Wind|Envision Energy Philippines Corporation|Lavezares, Rosario, Victoria and Allen|Northern Samar|200|2028
Negros Occidental Wind|Wind|Apolaki One Inc.|Manapla, Victorias, E.B. Magalona and Cadiz|Negros Occidental|300|2028|10.85,123.1
Sibunag Wind|Wind|Ganubis Renewable Energy, Inc.|Sibunag|Guimaras|103.5|2028|10.52,122.65
Kandungaw Wind|Wind|MC Project Solutions Inc.|Badian and Dalaguete|Cebu|100|2028|9.83,123.43
Mabinay Wind|Wind||Mabinay|Negros Oriental|150|2028
Bais Wind|Wind|Envision Energy Philippines Corporation|Bais, Mabinay and Manjuyod|Negros Oriental|150|2033|9.68,123.0
Caluya Wind|Wind|The Blue Circle Philippines Mindoro Corp.|Caluya, on and offshore|Antique|967|2028|11.93,121.55
Sebaste Offshore Wind|Wind||Off Sebaste|Antique|300|2029|11.58,121.98
Sibonga Wind|Wind|Apolaki One Inc.|Sibonga, Barili and Dumanjug|Cebu|50|2028
Samar Norte Offshore Wind|Wind|CI NMF (PH) Corp.|Off Northern Samar|Northern Samar|650|2028|12.65,124.75
Northern Samar Wind|Wind||Northern Samar|Northern Samar|200|2030|12.45,124.7
San Isidro Wind|Wind|Lihangin Wind Energy Corp.|San Isidro|Northern Samar|206.3|TBD
Valencia Wind|Wind|Stark Wind Energy Corp.|Garcia Hernandez and Valencia|Bohol|200|2029
Bohol 2 Anda Wind|Wind|Tri-Conti ECC Renewables Corporation|Anda, Candijay and Guindulman|Bohol|50|2029
Dumangas Wind|Wind||Dumangas|Iloilo|200|2029
E.B. Magalona Wind|Wind||Enrique B. Magalona|Negros Occidental|160|2029|10.87,123.0
Silay Wind|Wind||Silay|Negros Occidental|192|2029
Ginatilan Wind|Wind|Tech Energie Reserves, Inc.|Ginatilan, Samboan and Oslob|Cebu|100|2029
Malabuyoc Wind|Wind|Tech Energie Reserves, Inc.|Malabuyoc, Ginatilan and Boljoon|Cebu|100|2029
Anini-y Wind|Wind||Anini-y|Antique|150|2029|10.45,121.95
Antique Onshore Wind|Wind|wpd Philippines Onshore, Inc.|Antique and Aklan|Antique|150|2030|11.35,122.15
Pandan Wind|Wind|Viento Energy 5 Corp.|Pandan|Antique|62|2031|11.72,122.1
Iloilo Onshore Wind|Wind|wpd Philippines Onshore, Inc.|Alimodian, Leon, Igbaras and Sibalom|Iloilo|200|2033|10.82,122.32
Greater Iloilo Wind|Wind|CI San Jose Corp.|Iloilo|Iloilo|2000|2033|11.0,122.55
Concepcion Wind|Wind|First Gen Visayas Energy Inc.|Concepcion|Iloilo|100|2030|11.22,123.07
Lemery Wind|Wind|First Gen Visayas Energy Inc.|Lemery|Iloilo|100|2031|11.23,122.93
East Panay Offshore Wind|Wind|BuhaWind Energy East Panay Corporation|Off Iloilo and Guimaras|Iloilo|990|2032|10.95,123.05
GS4 Offshore Wind|Wind|Vind Energy Corp.|Off Iloilo|Iloilo|910|2031|11.45,123.35
GS1 Offshore Wind|Wind|Vind Energy Corp.|Off Guimaras|Guimaras|574|2031|10.33,122.35
GS2 Offshore Wind|Wind|Vind Energy Corp.|Off Guimaras|Guimaras|728|2032|10.25,122.5
Guimaras 1 Offshore Wind|Wind|Energy Development Corporation|Off Guimaras|Guimaras|582|2029|10.38,122.45
Guimaras Onshore Wind|Wind|Energy Development Corporation|Buenavista, San Lorenzo, Sibunag and Nueva Valencia|Guimaras|100|2029|10.56,122.6
Buenavista Wind|Wind|First Gen Visayas Energy Inc.|Buenavista|Guimaras|100|2030|10.68,122.64
Highlands Guimaras Wind|Wind|Freya Renewables Inc.|Sibunag, San Lorenzo and Jordan|Guimaras|100|2033|10.62,122.62
Guimaras-Negros Occidental Offshore Wind|Wind|Energy Development Corporation|Off Guimaras and Negros Occidental|Negros Occidental|600|2029|10.42,122.72
Iloilo-Guimaras Offshore Wind|Wind|Energy Development Corporation|Off Iloilo, Guimaras and Negros Occidental|Iloilo|1000|2029|10.88,122.93
Guimaras Strait Wind|Wind|Triconti Southwind Corporation|Guimaras Strait|Negros Occidental|600|2029|11.02,123.19
Guimaras Strait II Wind|Wind|Jet Stream Windkraft Corporation|Guimaras Strait|Iloilo|600|2030|11.08,123.22
Haraya IV Offshore Wind|Wind|Haraya Wind Energy Corporation|Off Negros Occidental|Negros Occidental|1215|2031|10.1,122.55
Oton Bank Offshore Wind|Wind|Earth Sol Power Corp.|Off Iloilo and Guimaras|Iloilo|510|2031|10.55,122.33
San Lorenzo Bank Offshore Wind|Wind|Earth Sol Power Corp.|Off Iloilo, Guimaras and Negros Occidental|Guimaras|593|2031|10.63,122.8
San Enrique Bank Offshore Wind|Wind|Earth Sol Power Corp.|Off Guimaras and Negros Occidental|Negros Occidental|500|2031|10.35,122.78
Kabankalan Wind|Wind|First Gen Visayas Energy Inc.|Kabankalan and Ayungon|Negros Occidental|100|2030|9.88,122.95
Negros Wind|Wind|First Gen Visayas Energy Inc.|Himamaylan, Binalbagan, La Libertad and Ayungon|Negros Oriental|100|2030|10.05,123.12
Negros Oriental Onshore and Offshore Wind|Wind||Negros Oriental, on and offshore|Negros Oriental|3400|2032|9.15,122.95
Tambobo Bay Wind|Wind|CleanTech Global Renewables, Inc.|Tambobo Bay, on and offshore|Negros Oriental|922|2032|9.03,123.12
Dumaguete Offshore Wind|Wind||Off Dumaguete|Negros Oriental|100|2034|9.28,123.36
Leyte Wind|Wind|Envision Energy Philippines Corporation|Leyte and Capoocan|Leyte|200|2033|11.35,124.52'''
MI='''San Ramon coal plant|Coal|San Ramon Power, Inc.|Zamboanga|Zamboanga|120|2028|7.0,121.93
Amacan Geothermal|Geothermal|Geothermal Energy Development Corporation|Maco, Mabini, Nabunturan and New Bataan|Davao de Oro|119|2030|7.38,125.98
Agus III Hydro|Hydro|Maranao Energy Corp.|Pantar|Lanao del Norte|225|2028|8.06,124.27
South Pulangi Hydro|Hydro|Pulangi Hydro Power Corporation|Damulog|Bukidnon|250|2030
Jasaan Solar|Solar|Lohas & Soul Lighting Inc.|Jasaan|Misamis Oriental|58|2026
The Ark Solar|Solar|Claveria Solar Energy Corp.|Claveria|Misamis Oriental|99|2026
Agrovoltaic Solar|Solar|Embrace Nature Power1 Corporation|General Santos|South Cotabato|180|2027
Bawing Solar|Solar|Alabel Solar Energy Corporation|General Santos|South Cotabato|74.8|2028|6.0,125.12
Sinawal Solar|Solar|Emerging Energy Resources 2, Inc.|General Santos|South Cotabato|150.7|2028|6.15,125.1
Bluefin Solar|Solar|TPI Azimuth Corp.|Maasim and General Santos|Sarangani|150|2028
SPPC Solar, phases 2 and 3|Solar|Alabel Solar Energy Corporation|Alabel|Sarangani|88.2|2028-2029
Banaybanay Solar|Solar|DY Green Energy Corporation|Banaybanay|Davao Oriental|49.7|TBD
Titan V Solar|Solar|Apolaki Four, Inc.|Barobo and Tagbina|Surigao del Sur|150|TBD
Caraga Wind, phase 1|Wind|Caraga Wind Energy Corp.|Surigao City, Malimono, Sison, Placer and Mainit|Surigao del Norte|216|2026|9.65,125.5
Caraga Wind, phase 2|Wind|Caraga Wind Energy Corp.|Jabonga|Agusan del Norte|80|2029
Lake Mainit Wind|Wind|UPC Mindanao Wind Power Corp.|Malimono, Mainit and Jabonga|Surigao del Norte|200|2029|9.5,125.45
Bukidnon Wind|Wind|Northmin Renewables Corp.|Malaybalay, Cabanglasan and San Fernando|Bukidnon|136|2030
Misor Wind|Wind|Northmin Renewables Corp.|Balingoan, Claveria, Salay and Medina|Misamis Oriental|200|2030|8.87,124.85
Kauswagan Wind|Wind|First Gen Visayas Energy Inc.|Kauswagan, Poona Piagapo and Munai|Lanao del Norte|100|2031|8.1,124.08
Camiguin Wind|Wind|Freya Renewables Inc.|Guinsiliban, Sagay and Mahinog|Camiguin|100|2033|9.12,124.75
Dapitan Wind|Wind|Great Atlantic New Energy, Inc.|Dapitan|Zamboanga del Norte|200|2030'''
# running plants: name | type | operator | town | province | MW | optional lat,lon ('=' keeps the position already on the map)
RUN_LUZ='''Anda coal plant|Coal|Anda Power Corporation|Mabalacat|Pampanga|83.7
APEC coal plant|Coal|Asia Pacific Energy Corporation|Mabalacat|Pampanga|52|15.18,120.57
Calaca|Coal|SEM-Calaca Power Corporation|Calaca|Batangas|600|13.9303,120.7886
SLPGC, Calaca|Coal|Southwest Luzon Power Generation Corporation|Calaca|Batangas|300|13.936,120.795
SLTEC, Batangas|Coal|South Luzon Thermal Energy Corporation|Calaca|Batangas|270|=
GNPower Dinginin|Coal|GNPower Dinginin Ltd. Co.|Mariveles|Bataan|1450|=
GNPower Mariveles|Coal|GNPower Mariveles Energy Center|Mariveles|Bataan|651.6|=
Mariveles (MPGC), units 1 to 4|Coal|Mariveles Power Generation Corporation|Mariveles|Bataan|600|14.432,120.553
Masinloc, units 1 to 3|Coal|Masinloc Power Co. Ltd.|Masinloc|Zambales|1025.9|=
Pagbilao|Coal|Therma Luzon Inc. and Pagbilao Energy Corporation|Pagbilao|Quezon|1201.8|=
Quezon Power, Mauban|Coal|Quezon Power (Philippines) Limited Co.|Mauban|Quezon|538.4|=
San Buenaventura, Mauban|Coal|San Buenaventura Power Ltd. Co.|Mauban|Quezon|528.1|14.225,121.76
Limay|Coal|Limay Power Inc.|Limay|Bataan|600|=
Sual|Coal|Sual Power Inc.|Sual|Pangasinan|1294|=
Petron refinery power plant|Coal|Petron Corporation|Limay|Bataan|184.4|14.533,120.597
Bauang|Oil|1590 Energy Corporation|Bauang|La Union|235.2|=
Subic Diesel|Oil|One Subic Power Generation Corporation|Olongapo|Zambales|120|14.82,120.3
Bulacan Power|Oil|Bulacan Power Generation Corporation|Norzagaray|Bulacan|54.6
Ingrid, Pililla|Oil|Ingrid Power Holdings, Inc.|Pililla|Rizal|179.8|14.4,121.33
Therma Mobile barges, Navotas|Oil|Therma Mobile Inc.|Navotas|Metro Manila|239.2|14.66,120.945
Limay combined cycle|Oil|Panasia Energy Inc.|Limay|Bataan|666.7|=
Avion|Natural gas|Prime CoreGen Corporation|Batangas City|Batangas|130.8|13.775,121.03
Ilijan|Natural gas|South Premiere Power Corporation|Batangas City|Batangas|1436.5|=
San Gabriel|Natural gas|Prime CoreGen Corporation|Batangas City|Batangas|442.9|=
San Lorenzo|Natural gas|Prime CoreGen Corporation|Batangas City|Batangas|586.5|=
Santa Rita|Natural gas|Prime CoreGen Corporation|Batangas City|Batangas|1173|=
Excellent Energy|Natural gas|Excellent Energy Resources Inc.|Batangas City|Batangas|1320|=
BacMan|Geothermal|Bac-Man Geothermal Inc.|Manito and Sorsogon City|Sorsogon|140|=
MakBan|Geothermal|AP Renewables Inc.|Santo Tomas, Bay and Calauan|Batangas|442.8|=
Tiwi|Geothermal|AP Renewables Inc.|Tiwi|Albay|234|=
Tanawon|Geothermal|Bac-Man Geothermal Inc.|Sorsogon City|Sorsogon|21.6|=
Calatagan|Solar|Solar Philippines Calatagan Corporation|Calatagan and Balayan|Batangas|63.3|=
Concepcion 1 Solar|Solar|Solar Philippines Tarlac Corporation|Concepcion|Tarlac|100|15.335,120.695
Currimao 2 Solar|Solar|Nuevo Solar Energy Corp.|Currimao|Ilocos Norte|83.3
Petrosolar, Tarlac|Solar|PetroSolar Corporation|Tarlac City|Tarlac|50.1|=
Sta. Rita Solar, Subic|Solar|Jobin-Sqm Inc.|Subic Bay Freeport|Bataan|100.5|14.76,120.31
Subic New Solar|Solar|Jobin-Sqm Inc.|Morong and Hermosa|Bataan|72.1|14.74,120.33
San Miguel Solar, Bulacan|Solar|PowerSource First Bulacan Solar, Inc.|San Miguel|Bulacan|80.9
Palauig Solar|Solar|AC Energy Corp.|Palauig|Zambales|63
Palauig Solar (Shizen)|Solar|Shizen Inc.|Palauig|Zambales|75.2|15.42,119.95
Alaminos Solar|Solar|AC Energy Corp.|Alaminos|Laguna|120.3
Sta. Rosa Solar, Tarlac|Solar|Terasu Energy Inc.|Concepcion|Tarlac|60.1|15.3,120.7
Arayat-Mexico Solar|Solar|Greencore Power Solutions 3, Inc.|Arayat and Mexico|Pampanga|115.7
Arayat A3 Solar|Solar|Citicore Solar Pampanga 1 Inc.|Arayat|Pampanga|42|15.13,120.78
Majestic Solar, Cavite|Solar|Majestic Power Corporation|Rosario|Cavite|41.3
Pinugay Solar|Solar|PH Renewables, Inc.|Baras|Rizal|113.8|14.6,121.25
Cayanga-Bugallon|Solar|PV Sinag Power Inc.|Bugallon|Pangasinan|94.7|=
Laoag Solar, Aguilar|Solar|PV Sinag Power Inc.|Aguilar|Pangasinan|159
San Marcelino|Solar|Santa Cruz Solar Energy, Inc.|San Marcelino|Zambales|384.8|=
Calabanga Solar|Solar|Calabanga Renewable Energy, Inc.|Calabanga|Camarines Sur|74.1
Cagayan North Solar|Solar|Natures Renewable Energy Development Corporation|Lal-lo|Cagayan|133.5
Tanauan Solar|Solar|Prime Solar Solutions Corp.|Tanauan|Batangas|64.1
Maragondon Solar|Solar|Prime Solar Solutions Corp.|Maragondon|Cavite|64.6
Bongabon Solar|Solar|Nuevasol Energy Corp.|Bongabon|Nueva Ecija|42.9
Gamu Solar|Solar|Megasol Energy 1 Inc.|Gamu|Isabela|56.6
Armenia Solar|Solar|RE Resources, Inc.|Tarlac City|Tarlac|46.7|15.43,120.55
Sto. Domingo Solar|Solar|Sinocalan Solar Power Corp.|San Manuel|Pangasinan|59.8|16.06,120.64
Samal Solar|Solar|Samal Solar Renewable Energy Corp.|Samal|Bataan|49.2
Ilocos Norte Solar|Solar|Energy Logics Philippines, Inc.|Burgos|Ilocos Norte|100.1|18.5,120.61
Cordon Solar|Solar|Greenergy For Global, Inc.|Cordon|Isabela|64
Olongapo Solar|Solar|AP Renewable Energy Corporation|Olongapo|Zambales|221.1
Ambuklao|Hydro|SN Aboitiz Power-Benguet, Inc.|Bokod|Benguet|105|=
Binga|Hydro|SN Aboitiz Power-Benguet, Inc.|Itogon|Benguet|140.1|=
Angat|Hydro|Angat Hydropower Corporation|Norzagaray|Bulacan|200|=
Bakun|Hydro|Luzon Hydro Corporation|Alilem|Ilocos Sur|74.8|=
Casecnan|Hydro|Fresh River Lakes Corporation|Pantabangan|Nueva Ecija|168|=
Kalayaan pumped storage|Hydro|Cleanergy 9 Power Inc.|Kalayaan|Laguna|736|=
Magat|Hydro|SN Aboitiz Power-Magat, Inc.|Ramon|Isabela|360|=
Pantabangan|Hydro|First Gen Hydro Power Corporation|Pantabangan|Nueva Ecija|120.8|=
San Roque|Hydro|Strategic Power Development Corp.|San Manuel|Pangasinan|435|=
Bangui Bay|Wind|North Wind Power Development Corporation|Bangui|Ilocos Norte|51.9|=
Burgos|Wind|EDC Burgos Wind Power Corporation|Burgos|Ilocos Norte|97.9|=
Caparispisan|Wind|North Luzon Renewable Energy Corporation|Pagudpud|Ilocos Norte|81|=
Caparispisan II, first part|Wind|Amihan Renewable Energy Corp.|Pagudpud|Ilocos Norte|50|18.585,120.81
Pililla|Wind|Alternergy Wind One Corporation|Pililla|Rizal|54|=
Alaminos battery|Storage|Giga Ace 4, Inc.|Alaminos|Laguna|58.8|14.06,121.25
Lamao battery|Storage|SMGP BESS Power Inc.|Limay|Bataan|66.1|14.52,120.61
Bataan battery, Limay|Storage|SMGP BESS Power Inc.|Limay|Bataan|47.5|14.55,120.595
San Manuel battery|Storage|SMGP BESS Power Inc.|San Manuel|Pangasinan|60.8|16.07,120.66
Magat battery|Storage|SN Aboitiz Power-Magat, Inc.|Ramon|Isabela|52.1|16.82,121.47
Concepcion battery|Storage|SMGP BESS Power Inc.|Concepcion|Tarlac|72.3|15.325,120.66
Gamu battery|Storage|SMGP BESS Power Inc.|Gamu|Isabela|40|17.06,121.83
Lumban battery|Storage|SMGP BESS Power Inc.|Lumban|Laguna|57.1
Magapit battery|Storage|SMGP BESS Power Inc.|Lal-lo|Cagayan|45.8|18.13,121.67
Masinloc battery|Storage|Masinloc Power Co. Ltd.|Masinloc|Zambales|35|15.56,119.935
Bay battery|Storage|AP Renewables Inc.|Bay|Laguna|31.3|14.16,121.27'''
# Smaller plants, and everything in Visayas and Mindanao. The extra last field is the source. Most rows are from a
# public copy of DOE's 2024 list, kept only where they fit inside DOE's totals for 30 September 2026.
RUN_MORE='''luz|UPPC, Calumpit|Coal|United Pulp and Paper Co., Inc.|Calumpit|Bulacan|30|14.899,120.774|DOE list, 2024
luz|Caliraya|Hydro|PSALM (government)|Lumban|Laguna|39.1|14.299,121.47|DOE list, 2024
luz|Botocan|Hydro|PSALM (government)|Majayjay|Laguna|22.8|14.056,121.485|DOE list, 2024
luz|La Trinidad|Hydro|Hedcor, Inc.|La Trinidad|Benguet|20.4|16.48,120.577|DOE list, 2024
luz|Angat auxiliary units|Hydro|Angat Hydropower Corporation|Norzagaray|Bulacan|18|14.9,121.155|DOE list, 2024
luz|Sabangan|Hydro|Hedcor, Inc.|Sabangan|Mountain Province|15|16.929,120.92|DOE list, 2024
luz|Maibarara|Geothermal|Maibarara Geothermal Inc.|Santo Tomas|Batangas|32|14.138,121.165|DOE list, 2024
luz|MakBan binary|Geothermal|AP Renewables Inc.|Bay|Laguna|15.7|14.105,121.21|DOE list, 2024
luz|Isabela Biomass, Alicia|Biomass|Isabela Biomass Energy Corporation|Alicia|Isabela|20|16.839,121.734|DOE list, 2024
luz|Green Future, San Mariano|Biomass|Green Future Innovation Inc.|San Mariano|Isabela|19.8|16.987,121.995|DOE list, 2024
luz|Cagayan Biomass, Burgos|Biomass|Cagayan Biomass Energy Corporation|Burgos|Isabela|15|17.069,121.761|DOE list, 2024
luz|Bataan 2020, Samal|Biomass|Bataan 2020 Power Ventures Inc.|Samal|Bataan|12.5|14.767,120.496|DOE list, 2024
luz|Grass Gold, Llanera|Biomass|Grass Gold Renewable Energy Corporation|Llanera|Nueva Ecija|12|15.7,121.013|DOE list, 2024
luz|Green Innovations, Talavera|Biomass|Green Innovations for Tomorrow Corporation|Talavera|Nueva Ecija|12|15.694,120.899|DOE list, 2024
luz|San Jose City I Power|Biomass|San Jose City I Power Corporation|San Jose City|Nueva Ecija|24|15.779,120.997|DOE list, 2024
luz|Cleangreen, Orani|Biomass|Cleangreen Energy Corporation|Orani|Bataan|12|14.784,120.466|DOE list, 2024
luz|Hypergreen, Bocaue|Biomass|Hypergreen Energy Corporation|Bocaue|Bulacan|12|14.809,120.918|DOE list, 2024
luz|Raslag Solar|Solar|Raslag Corp.|Mexico and Magalang|Pampanga|41.1|15.165,120.63|DOE list, 2024
luz|Clark Solar|Solar|Citicore Renewable Energy Corporation|Mabalacat|Pampanga|22.3|15.282,120.549|DOE list, 2024
luz|Mariveles Solar|Solar|Citicore Solar Bataan, Inc.|Mariveles|Bataan|18|14.451,120.536|DOE list, 2024
luz|Tagalag Solar|Solar|Ecopark Energy of Valenzuela Corporation|Valenzuela City|Metro Manila|16|14.724,120.938|DOE list, 2024
luz|Bulacan III Solar|Solar|Citicore Solar Bulacan, Inc.|San Ildefonso|Bulacan|15|15.006,121.03|DOE list, 2024
luz|YH Green, Hermosa|Solar|YH Green Energy Incorporated|Hermosa|Bataan|14.5|14.832,120.449|DOE list, 2024
luz|Cabanatuan Solar|Solar|First Cabanatuan Renewable Ventures, Inc.|Cabanatuan City|Nueva Ecija|10.3|15.497,120.991|DOE list, 2024
vis|Therma Visayas|Coal|Therma Visayas, Inc.|Toledo City|Cebu|338|10.351,123.602|DOE list, 2024
vis|Panay Energy, Iloilo|Coal|Panay Energy Development Corporation|Iloilo City|Iloilo|317.4|10.725,122.595|DOE list, 2024
vis|Cebu Energy, Toledo|Coal|Cebu Energy Development Corporation|Toledo City|Cebu|251.1|10.387,123.641|DOE list, 2024
vis|KEPCO SPC, Naga|Coal|KEPCO SPC Power Corporation|Naga City|Cebu|221|10.218,123.762|DOE list, 2024
vis|Palm Concepcion|Coal|Palm Concepcion Power Corporation|Concepcion|Iloilo|135|11.188,123.121|DOE list, 2024
vis|Toledo Power|Coal|Toledo Power Co.|Toledo City|Cebu|83.7|10.38,123.648|DOE list, 2024
vis|Isabel diesel|Oil|Isabel Ancillary Services Co. Ltd.|Isabel|Leyte|86.3|10.897,124.444|DOE list, 2024
vis|Cebu Private Power|Oil|Meridian Power Inc.|Cebu City|Cebu|70.6|10.29,123.898|DOE list, April 2026
vis|Panay Diesel III, Dingle|Oil|SPC Island Power Corporation|Dingle|Iloilo|58.3|11.024,122.631|DOE list, 2024
vis|Panay Diesel I, Dingle|Oil|SPC Island Power Corporation|Dingle|Iloilo|22.3|11.034,122.641|DOE list, 2024
vis|East Asia Utilities|Oil|East Asia Utilities Corporation|Lapu-Lapu City|Cebu|49.6|10.334,123.986|DOE list, 2024
vis|Therma Power Visayas|Oil|Therma Power Visayas, Inc.|Naga City|Cebu|44.6|10.208,123.752|DOE list, 2024
vis|Carmen diesel, Toledo|Oil|Toledo Power Co.|Toledo City|Cebu|34.4|10.395,123.65|DOE list, April 2026
vis|Power Barge 101|Oil|More Power Barge, Inc.|Iloilo City|Iloilo|32|10.698,122.59|DOE list, 2024
vis|Power Barge 104|Oil|SPC Power Corporation|Ubay|Bohol|32|10.054,124.526|DOE list, 2024
vis|Calumangan diesel|Oil|Central Negros Power Reliability, Inc.|Bago City|Negros Occidental|31|10.56,122.887|DOE list, 2024
vis|Bohol diesel|Oil|SPC Island Power Corporation|Tagbilaran City|Bohol|22.1|9.646,123.875|DOE list, 2024
vis|Calbayog bunker|Oil|GT-Energy Corp.|Calbayog City|Samar|11.2|12.056,124.644|DOE list, 2024
vis|Enervantage, Panit-an|Oil|Enervantage Suppliers Co. Inc.|Panit-an|Capiz|11|11.469,122.758|DOE list, 2024
vis|Unified Leyte|Geothermal|Energy Development Corporation|Kananga and Ormoc|Leyte|578|=|DOE total, September 2026, minus the other three
vis|Tongonan I|Geothermal|Green Core Geothermal Inc.|Kananga|Leyte|123|11.162,124.637|DOE list, 2024
vis|Palinpinon|Geothermal|Green Core Geothermal Inc.|Valencia|Negros Oriental|192.5|9.295,123.173|DOE list, 2024
vis|Nasulo|Geothermal|Energy Development Corporation|Valencia|Negros Oriental|49.4|9.28,123.153|DOE list, 2024
vis|Timbaban|Hydro|Oriental Energy and Power Generation Corporation|Madalag|Aklan|18.9|11.54,122.216|DOE list, April 2026
vis|Tubig|Hydro|Taft Hydroenergy Corporation|Taft and Hinabangan|Samar|15.9|11.805,125.091|DOE list, 2024
vis|Helios, Cadiz|Solar|Helios Solar Energy Corp.|Cadiz City|Negros Occidental|132.5|10.924,123.297|DOE list, 2024
vis|First Toledo|Solar|Citicore Solar Cebu, Inc.|Toledo City|Cebu|60|10.415,123.674|DOE list, 2024
vis|Sepalco, Palo|Solar|Sulu Electric Power and Light (Phils.), Inc.|Palo|Leyte|50|11.137,124.917|DOE list, 2024
vis|Islasol III, Manapla|Solar|Negros Island Solar Power Inc.|Manapla|Negros Occidental|48|10.943,123.167|DOE list, 2024
vis|Islasol II, La Carlota|Solar|Negros Island Solar Power Inc.|La Carlota City|Negros Occidental|32|10.444,122.932|DOE list, 2024
vis|SaCaSun, San Carlos|Solar|San Carlos Sun Power Inc.|San Carlos City|Negros Occidental|46.8|10.505,123.415|DOE list, 2024
vis|Sacasol I, San Carlos|Solar|San Carlos Solar Energy Inc.|San Carlos City|Negros Occidental|45|10.523,123.435|DOE list, 2024
vis|Silay Solar|Solar|Citicore Solar Negros Occidental, Inc.|Silay City|Negros Occidental|25|10.806,122.993|DOE list, 2024
vis|First Solar, Ormoc|Solar|First Solar Energy Corp.|Ormoc City|Leyte|24.5|11.07,124.62|DOE list, 2024
vis|Monte Solar, Bais|Solar|Monte Solar Energy Inc.|Bais City|Negros Oriental|18|9.635,123.097|DOE list, 2024
vis|San Lorenzo, Guimaras|Wind|Guimaras Wind Corporation|San Lorenzo|Guimaras|54|10.591,122.692|DOE list, 2024
vis|Nabas|Wind|PetroWind Energy Inc.|Nabas|Aklan|50|11.88,121.986|DOE total, September 2026, minus San Lorenzo
vis|BISCOM, Negros|Biomass|Binalbagan-Isabela Sugar Company|Binalbagan|Negros Occidental|48.5|10.2,122.867|DOE list, 2024
vis|URC, Kabankalan|Biomass|Universal Robina Corporation|Kabankalan City|Negros Occidental|46|9.991,122.812|DOE list, 2024
vis|Victorias Milling|Biomass|Victorias Milling Company Inc.|Victorias City|Negros Occidental|63|10.881,123.068|DOE list, 2024
vis|Hawaiian Philippine, Silay|Biomass|Hawaiian-Philippine Company|Silay City|Negros Occidental|28|10.831,123.003|DOE list, 2024
vis|South Negros Biopower|Biomass|South Negros Biopower, Inc.|La Carlota City|Negros Occidental|25|10.42,122.92|DOE list, 2024
vis|North Negros Biopower|Biomass|North Negros Biopower, Inc.|Manapla|Negros Occidental|25|10.955,123.185|DOE list, 2024
vis|First Farmers, Talisay|Biomass|First Farmers Holding Corporation|Talisay City|Negros Occidental|21.8|10.737,123.044|DOE list, 2024
vis|Azucarera de Bais|Biomass|Central Azucarera de Bais|Bais City|Negros Oriental|20|9.539,123.1|DOE list, 2026
vis|San Carlos Biopower|Biomass|San Carlos Biopower, Inc.|San Carlos City|Negros Occidental|20|10.495,123.405|DOE list, 2024
vis|Central Azucarera de San Antonio|Biomass|Central Azucarera de San Antonio Inc.|Passi City|Iloilo|15|11.089,122.622|DOE list, 2024
vis|Ormoc battery|Storage|SMGP BESS Power Inc.|Ormoc City|Leyte|47.4|11.09,124.644|DOE list, 2024
vis|Kabankalan battery|Storage|SMCGP Philippines Energy Storage Co. Ltd.|Kabankalan City|Negros Occidental|34.7|10.019,122.848|DOE list, 2024
vis|Toledo battery|Storage|SMGP BESS Power Inc.|Toledo City|Cebu|23.7|10.425,123.68|DOE list, 2024
vis|Ubay battery|Storage|SMGP BESS Power Inc.|Ubay|Bohol|23.3|10.026,124.513|DOE list, 2024
min|GNPower Kauswagan|Coal|GNPower Kauswagan Ltd. Co.|Kauswagan|Lanao del Norte|604|8.186,124.118|DOE list, 2024
min|FDC Misamis|Coal|FDC Misamis Power Corporation|Villanueva|Misamis Oriental|405|8.561,124.748|DOE list, 2024
min|Therma South, Davao|Coal|Therma South Inc.|Davao City and Santa Cruz|Davao del Sur|300|6.965,125.479|DOE list, 2024
min|Malita|Coal|Malita Power Inc.|Malita|Davao Occidental|300|=|DOE total, September 2026, minus the others
min|Sarangani Energy, Maasim|Coal|Sarangani Energy Corporation|Maasim|Sarangani|237|5.868,125.08|DOE list, 2024
min|Mindanao Coal, Villanueva|Coal|PSALM (government)|Villanueva|Misamis Oriental|232|8.572,124.758|DOE list, 2024
min|Balingasag|Coal|Minergy Power Corporation|Balingasag|Misamis Oriental|165|8.766,124.768|DOE list, 2024
min|PSPE, Iligan|Coal|Powersource Philippines Energy Inc.|Iligan City|Lanao del Norte|25|8.285,124.265|DOE list, 2024
min|Mapalad, Iligan|Oil|Mapalad Power Corporation|Iligan City|Lanao del Norte|114.4|8.328,124.255|DOE list, 2024
min|Western Mindanao Power|Oil|Western Mindanao Power Corporation|Zamboanga City|Zamboanga|112|7.082,122.214|DOE list, 2024
min|Therma Marine 1, Maco|Oil|Therma Marine Inc.|Maco|Davao de Oro|100|7.35,125.853|DOE list, 2024
min|Therma Marine 2, Nasipit|Oil|Therma Marine Inc.|Nasipit|Agusan del Norte|100|8.98,125.34|DOE list, 2024
min|Southern Philippines Power|Oil|Southern Philippines Power Corp.|Alabel|Sarangani|61.7|6.13,125.26|DOE list, 2024
min|Philippine Sinter|Oil|Philippine Sinter Corporation|Villanueva|Misamis Oriental|34.9|8.58,124.775|DOE list, 2024
min|Minergy diesel, Tablon|Oil|Mindanao Energy Systems, Inc.|Cagayan de Oro City|Misamis Oriental|46.3|8.477,124.725|DOE list, 2024
min|Peak Power Soccsargen|Oil|Peak Power Soccsargen, Inc.|General Santos City|South Cotabato|34.8|6.132,125.143|DOE list, 2024
min|King Energy, Jimenez|Oil|King Energy Generation Inc.|Jimenez|Misamis Occidental|16.2|8.323,123.763|DOE list, 2024
min|Zamcelco diesel|Oil|Zamboanga City Electric Cooperative, Inc.|Zamboanga City|Zamboanga|16|6.937,122.093|DOE list, 2024
min|King Energy, Panaon|Oil|King Energy Generation Inc.|Panaon|Misamis Occidental|15.7|8.372,123.832|DOE list, 2024
min|Mapalad Energy, Iligan|Oil|Mapalad Energy Generation Corp.|Iligan City|Lanao del Norte|15|8.237,124.247|DOE list, 2024
min|Supreme Power, Koronadal|Oil|Supreme Power Corporation|Koronadal City|South Cotabato|11.9|6.572,124.789|DOE list, 2024
min|Mati bunker|Oil|Supreme Power Corporation|Mati City|Davao Oriental|11|7.012,126.155|DOE list, 2024
min|Nickel Asia, Surigao|Oil|Nickel Asia Corporation|Surigao City|Surigao del Norte|10.9|9.77,125.483|DOE list, 2024
min|King Energy, Gingoog|Oil|King Energy Generation Inc.|Gingoog City|Misamis Oriental|10.6|8.871,125.046|DOE list, 2024
min|Pacerm-1, El Salvador|Oil|PACERM-1 Energy Corporation|El Salvador City|Misamis Oriental|10.5|8.566,124.515|DOE list, 2024
min|Peak Power Bukidnon|Oil|Peak Power Bukidnon, Inc.|Manolo Fortich|Bukidnon|10.4|8.416,124.821|DOE list, 2024
min|Pulangi IV|Hydro|PSALM (government)|Maramag|Bukidnon|255|7.787,125.024|DOE list, 2024
min|Agus 6|Hydro|PSALM (government)|Iligan City|Lanao del Norte|219|8.185,124.193|DOE list, 2024
min|Agus 2|Hydro|PSALM (government)|Saguiaran|Lanao del Sur|180|8.05,124.273|DOE list, 2024
min|Agus 4|Hydro|PSALM (government)|Balo-i|Lanao del Norte|158.1|8.135,124.203|DOE list, 2024
min|Agus 1|Hydro|PSALM (government)|Marawi City|Lanao del Sur|80.5|8.004,124.286|DOE list, 2024
min|Agus 5|Hydro|PSALM (government)|Iligan City|Lanao del Norte|55|8.17,124.205|DOE list, 2024
min|Agus 7|Hydro|PSALM (government)|Iligan City|Lanao del Norte|54|8.2,124.185|DOE list, 2024
min|Manolo Fortich|Hydro|Hedcor Bukidnon, Inc.|Manolo Fortich|Bukidnon|73.3|8.425,124.95|DOE list, 2024
min|Sibulan, Davao del Sur|Hydro|Hedcor Sibulan, Inc.|Santa Cruz|Davao del Sur|42.6|6.952,125.406|DOE list, 2024
min|Lake Mainit|Hydro|Agusan Power Corporation|Jabonga|Agusan del Norte|24.9|9.349,125.485|DOE list, 2024
min|Mt Apo|Geothermal|Energy Development Corporation|Kidapawan City|Cotabato|112.2|7.013,125.22|DOE list, 2024
min|Digos|Solar|Alterpower Digos Solar, Inc.|Digos City|Davao del Sur|28.6|6.771,125.285|DOE list, 2024
min|Santos Solar, General Santos|Solar|Astronergy Development Gensan Inc.|General Santos City|South Cotabato|25|=|DOE list, 2026
min|Kirahon|Solar|Kirahon Solar Energy Corporation|Villanueva|Misamis Oriental|12.5|8.556,124.787|DOE list, 2024
min|Kibawe Solar|Solar|Asian Greenergy Corporation|Kibawe|Bukidnon|10.5|7.561,124.971|DOE list, 2024
min|Crystal Sugar, Maramag|Biomass|Crystal Sugar Company, Inc.|Maramag|Bukidnon|35.9|7.764,125.024|DOE list, 2024
min|Lamsan, Sultan Kudarat|Biomass|Lamsan Power Corporation|Sultan Kudarat|Maguindanao del Norte|15|7.276,124.302|DOE list, 2024
min|Biotech Farms, Banga|Biomass|Biotech Farms, Inc.|Banga|South Cotabato|12.4|6.461,124.802|DOE list, 2024
min|Biotech Farms, Tantangan|Biomass|Biotech Farms, Inc.|Tantangan|South Cotabato|6|6.58,124.754|DOE list, 2024
min|Therma Marine battery, Maco|Storage|Therma Marine Inc.|Maco|Davao de Oro|49|7.34,125.843|DOE list, 2024
min|Maco battery|Storage|SMGP BESS Power Inc.|Maco|Davao de Oro|24.3|7.402,125.852|DOE list, 2024
min|Malita battery|Storage|SMGP BESS Power Inc.|Malita|Davao Occidental|22.8|6.393,125.618|DOE list, 2024
min|Jasaan battery|Storage|SMGP BESS Power Inc.|Jasaan|Misamis Oriental|22.8|8.603,124.767|DOE list, 2024'''
GROUPS={
'San Miguel':['Masinloc Power','Limay Power','Mariveles Power Generation','Sual Power','South Premiere','Excellent Energy','SMGP BESS','SMCGP Philippines','SMC Global Light','Strategic Power Dev','Malita Power','Angat Hydropower','Petron '],
'Aboitiz Power':['GNPower Dinginin','GNPower Mariveles','Therma ','AP Renewable','SN Aboitiz','Luzon Hydro Corp','PV Sinag','Cleanergy','Hedcor','San Carlos Sun Power','South Premiere','Excellent Energy'],
'Meralco PowerGen':['St. Raphael','San Buenaventura','Panay Energy','Toledo Power','Cebu Energy Dev','Atimonan One','Terra Solar','PH Renewables','PowerSource First','Nuevo Solar','Solar Philippines Tarlac','South Premiere','Excellent Energy'],
'First Gen and EDC':['=Energy Development Corporation','Green Core','Bac-Man','EDC Burgos','First Gen','Fresh River','Prime CoreGen'],
'Prime Infra':['Prime CoreGen','Prime Solar','Olympia Violago','Ahunan','First Gen EcoPower'],
'ACEN':['AC Energy','SolarAce','Giga Ace','GigaWind','GIGASOL','Gigasol','Ingrid','North Luzon Renewable','North Wind Power','Santa Cruz Solar','Greencore','AC Laguna','AC Subic','Bayog Wind','Guimaras Wind Corp','Negros Island Solar','Amihan Renewable'],
'Citicore':['Citicore','Greencore'],
'DMCI and Semirara':['DMCI','SEM-Calaca','Southwest Luzon Power','St. Raphael'],
'Alsons Power':['Sarangani Energy','Western Mindanao Power','Southern Philippines Power','Mapalad Power'],
'Filinvest':['FDC Misamis'],
'Copenhagen Infrastructure Partners':['CI NMF','CI San Jose'],
'PetroGreen':['PetroSolar','Maibarara Geothermal','PetroWind','BuhaWind'],
'Envision Energy':['Envision'],
'Solar Philippines':['Solar Philippines Visayas','Solar Philippines Calatagan'],
'Government (NPC, PSALM)':['National Power Corp','PSALM'],
}
