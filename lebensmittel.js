// Lebensmittel ohne Strichcode, Werte je 100 g oder 100 ml.
// Mit Kennung in der letzten Spalte: gerundet aus dem Bundeslebensmittelschlüssel 4.0 (Max Rubner-Institut). Ohne: übliche Richtwerte.
// kennung|Name|weitere Suchwörter|g oder ml|Portionen|kcal Eiweiß Kohlenhydrate Fett Zucker Ballaststoffe gesättigt Salz|Kennung im BLS
const LM={};
`apfel|Apfel|Äpfel Obst|g|Stück 150;halber 75|58 .4 11.7 .5 10.5 2.3 .2 0|F110100
birne|Birne|Obst|g|Stück 160|58 .3 13.2 .3 10.1 2.8 0 0|F130100
banane|Banane|Obst|g|Stück 115;große 140;halbe 58|79 1.3 15.9 .4 13.9 2 .1 0|F503100
orange|Orange|Apfelsine Obst|g|Stück 160|49 1 8.8 .2 8.8 2.2 0 .01|F603100
mandarine|Mandarine|Clementine Obst|g|Stück 65|53 1 10.1 .3 10.1 1.1 0 .01|F606100
zitrone|Zitrone||g|Stück 60;EL Saft 10|40 .7 3.2 .4 3.2 1.3 .1 .01|F601100
grapefruit|Grapefruit|Pampelmuse Obst|g|halbe 130;Stück 260|35 .5 6.5 .1 6.5 .6 0 0|F604100
kiwi|Kiwi|Obst|g|Stück 75|61 .9 10.1 .5 10.1 3.9 0 .01|F514100
ananas|Ananas|Obst|g|Scheibe 80;Schale 150|46 .5 9.4 .1 9.4 1.4 0 .01|F501100
mango|Mango|Obst|g|halbe 130;Stück 260|60 .7 12 .5 11 1.7 .1 .02|F516100
trauben|Weintrauben|Trauben Obst|g|Handvoll 100;Schale 150|72 .7 15.5 .2 15.5 .6 0 0|F312100
erdbeere|Erdbeeren|Beeren Obst|g|Schale 150;Stück 15|38 .8 5.9 .4 5.9 2 0 0|F301100
himbeere|Himbeeren|Beeren Obst|g|Handvoll 60;Schale 125|43 1 5.2 .3 5.2 4.7 0 0|F302100
heidelbeere|Heidelbeeren|Blaubeeren Beeren Obst|g|Handvoll 60;Schale 125|61 .5 9.7 .6 9.7 4.9 .1 .01|F304100
brombeere|Brombeeren|Beeren Obst|g|Handvoll 60;Schale 125|49 1.3 10.2 .2 5.4 3.2 0 0|F303100
ribisel|Ribisel (Johannisbeeren)|Beeren Obst|g|Handvoll 60;Schale 125|39 1.4 4.3 .2 4.3 3.5 0 .01|F321100
beerenmix|Beerenmischung, tiefgekühlt|TK Beeren Obst|g|Handvoll 80;Schale 150|50 1.1 7.9 .3 7 3.5 0 0|F092100
kirsche|Kirschen|Obst|g|Handvoll 100;Stück 8|70 .9 15.3 .3 13.7 1.9 .1 0|F211100
marille|Marille (Aprikose)|Obst|g|Stück 45|42 .8 8.2 .1 7.4 1.5 0 .01|F201100
pfirsich|Pfirsich|Obst|g|Stück 130|39 .7 8 .1 7 1.7 0 0|F203100
nektarine|Nektarine|Obst|g|Stück 130|48 1.1 9.2 .2 8.2 1.7 0 0|F202100
zwetschke|Zwetschke (Pflaume)|Obst|g|Stück 35|48 .3 10.7 .2 8.1 1.7 0 0|F223100
wassermelone|Wassermelone|Melone Obst|g|Scheibe 250;Schale 200|35 .6 7 .4 6.7 .2 0 .01|F535100
melone|Honigmelone|Zuckermelone Obst|g|Spalte 150|46 .5 10.1 .1 10.1 1.1 0 .04|F533100
granatapfel|Granatapfel|Obst|g|halber 90|79 .7 16.1 .6 16.1 2.2 0 .01|F506100
feige|Feige, frisch|Obst|g|Stück 50|52 1.3 9.6 .5 9.6 2 .1 0|F505100
dattel|Datteln, getrocknet|Trockenobst|g|Stück 8;Handvoll 40|356 2.6 79.3 .4 78.9 11.2 0 .01|F504400
rosinen|Rosinen|Trockenobst|g|EL 12;Handvoll 30|288 2.7 61.8 1 60.9 5.4 .2 .03|F840100
dpflaume|Dörrpflaumen|Trockenpflaumen Trockenobst|g|Stück 8;Handvoll 40|205 2.3 44.2 0 37.2 6.1 0 0|F220400
dmarille|Getrocknete Marillen|Aprikosen Trockenobst|g|Stück 7;Handvoll 40|216 2.7 44 .2 38.5 6 0 .01|F201400
apfelmus|Apfelmus||g|Portion 100;EL 25|59 .3 12.5 .4 11.6 1.8 .2 0|Y843143
avocado|Avocado||g|halbe 75;ganze 150|132 1.4 1.4 12.5 1.4 4.1 2.6 .01|F502100
oliven|Oliven||g|Stück 4;Portion 30|132 1.2 0 13.6 0 2.4 2.4 4.23|H510802
tomate|Tomate (Paradeiser)|Gemüse Cocktailtomaten Kirschtomaten|g|Stück 90;kleine 12;Portion 150|22 .9 3.2 .1 3.2 1.3 0 .01|G561100
gurke|Salatgurke|Gemüse|g|Portion 100;halbe 200|16 1.1 2 .2 2 .9 .1 .01|G520100
paprika|Paprika, frisch|Gemüse|g|Stück 150;halber 75|36 1 6.2 .2 6.2 2.2 0 0|G543100
karotte|Karotte (Möhre)|Gemüse gelbe Rübe|g|Stück 80;Portion 100|40 .8 6.5 .4 6.4 2.9 .1 .06|G620100
brokkoli|Brokkoli|Gemüse|g|Portion 150|35 3.6 2.3 .6 1.4 3 .1 .07|G312100
karfiol|Karfiol (Blumenkohl)|Gemüse|g|Portion 150|35 2.4 5.3 .3 2.2 2.9 0 .03|G311100
zucchini|Zucchini|Gemüse|g|Stück 200;Portion 150|22 1.3 3 .3 2 1.1 .1 0|G582100
melanzani|Melanzani (Aubergine)|Gemüse|g|Stück 250;Portion 150|19 .6 3 .2 2.7 1.4 0 .01|G510100
spinat|Spinat|Gemüse Blattspinat|g|Portion 150;Handvoll 30|18 2.1 .9 .3 .8 1.8 0 .12|G211100
salat|Blattsalat ohne Dressing|Kopfsalat Eisbergsalat Häuptelsalat Gemüse|g|Schüssel 80;Portion 50|18 1.5 1.7 .2 1.7 1.4 0 .08|G105100
vogerlsalat|Vogerlsalat (Feldsalat)|Rapunzel Gemüse|g|Portion 50|18 1.9 .8 .4 .8 1.8 0 .03|G104100
rucola|Rucola|Rauke Salat Gemüse|g|Handvoll 25|21 3.6 0 .4 0 1.7 .1 .07|G130100
champignon|Champignons|Pilze Schwammerl Gemüse|g|Portion 125;Stück 15|28 3.7 2.9 .3 .2 1.9 0 .1|K701100
zwiebel|Zwiebel|Gemüse|g|Stück 80;halbe 40|34 1.2 6 .1 6 1.4 0 .02|G480100
knoblauch|Knoblauch||g|Zehe 3|97 6 3 .4 2 28.3 .1 .02|G490100
lauch|Lauch (Porree)|Gemüse|g|Stange 150|36 2.1 5 .2 3.8 2.2 0 0|G470100
fisolen|Fisolen (grüne Bohnen)|Gemüse|g|Portion 150|34 2.1 4.1 .3 3 3.6 .1 0|G710132
erbsen|Erbsen|Gemüse|g|Portion 100;EL 20|77 4.9 10 .7 5.4 5.3 .1 .01|G760200
mais|Mais aus der Dose|Kukuruz Gemüse|g|Portion 80;Dose 285|79 2.7 10.8 1.9 6.2 3.6 .4 .37|G570902
weisskraut|Weißkraut (Weißkohl)|Kraut Krautsalat Gemüse|g|Portion 150|32 1.4 4.5 .2 4.4 3 0 .01|G342100
sauerkraut|Sauerkraut|Gemüse|g|Portion 150|23 1.1 1 .3 .8 2.1 .1 1.19|G345100
rotkraut|Rotkraut (Rotkohl), Blaukraut|Gemüse|g|Portion 150|56 1.3 10.3 .1 9.7 3.2 0 1.07|G341900
kohlsprossen|Kohlsprossen (Rosenkohl)|Gemüse|g|Portion 150|40 4.5 2.3 .3 1.6 4.4 .1 .02|G332100
kohlrabi|Kohlrabi|Gemüse|g|Stück 150|28 1.9 3.9 .2 3.7 1.5 0 .05|G331100
spargel|Spargel|Gemüse|g|Portion 250;Stange 60|28 2 4 .2 3.8 1.4 0 .01|G450100
kuerbis|Kürbis|Hokkaido Gemüse|g|Portion 200|30 1.4 5.3 .2 4.6 .8 0 .02|G581000
rueben|Rote Rüben (Rote Bete)|Gemüse|g|Stück 100;Portion 150|43 2.1 7.2 .1 7.2 2.5 0 .14|G613100
radieschen|Radieschen|Gemüse|g|Stück 10;Bund 100|18 1.1 2.3 .1 2.1 1.5 0 .06|G691100
sellerie|Stangensellerie|Gemüse|g|Stange 40|17 1.2 1.5 .1 1.4 2.6 0 .2|G220100
pastinake|Pastinake|Gemüse|g|Stück 120|59 2.7 9.7 .4 3.1 2.1 .1 .02|G640100
essiggurkerl|Essiggurkerl (Gewürzgurken)|Gurkerl|g|Stück 30|33 .9 5.5 0 5.5 .9 0 1.14|G520802
gemuesemix|Gemüsemischung, tiefgekühlt|TK Gemüse gemischt|g|Portion 200|36 2.3 4.4 .4 3.1 2.9 .1 .04|G090200
ingwer|Ingwer||g|Stück 10|48 1.9 6.8 .8 .5 1.9 .2 .03|R211200
erdaepfel|Erdäpfel (Kartoffeln), gekocht|Salzkartoffeln Pellkartoffeln Beilage|g|Portion 200;mittlerer 80|76 2 15.8 .1 .7 2 0 .01|K110132
suesskartoffel|Süßkartoffel, roh|Beilage Gemüse|g|Portion 200;Stück 250|119 1.6 25.2 .6 5.5 3.1 0 .01|K420100
braterdaepfel|Braterdäpfel (Bratkartoffeln)|Beilage|g|Portion 200|194 2.8 18.3 11.5 1.1 3.3 .8 .38|X651043
pueree|Erdäpfelpüree (Kartoffelpüree)|Kartoffelbrei Beilage|g|Portion 200;EL 40|88 2.4 12.4 3 1.7 .9 1.9 .29|X634012
pommes|Pommes frites|Fritten Beilage|g|Portion 150;kleine 100;große 200|239 3.4 31.1 10.7 1.6 2.5 .8 .96|X654042
wedges|Kartoffelspalten (Wedges)|Beilage|g|Portion 180|165 2.8 24 6 .7 3 .7 .8
kroketten|Kroketten|Beilage|g|Stück 30;Portion 150|246 6 26.9 12.1 .9 2.8 1.2 .29|X652912
reis|Reis, gekocht|Basmati Jasminreis weißer Beilage|g|Portion 180;EL 25|117 3.3 24.8 .3 .1 .6 0 .02|C352032
vkreis|Vollkornreis, gekocht|Naturreis Beilage|g|Portion 180|128 3 26.3 .9 .3 1.4 .2 0|C351032
reistrocken|Reis, trocken|roh ungekocht|g|Portion 70;Tasse 180|351 7.9 77.1 .6 .3 2.5 .1 .04|C352000
nudeln|Nudeln, gekocht|Pasta Spaghetti Beilage|g|Teller 250;Beilage 150|146 5.4 28.7 .7 .8 1.5 .1 0|E401032
vknudeln|Vollkornnudeln, gekocht|Pasta Spaghetti|g|Teller 250;Beilage 150|130 5.4 22.6 1.1 1 3.9 .2 0|E500032
nudelntrocken|Nudeln, trocken|Pasta Spaghetti roh ungekocht|g|Portion 90|346 12.4 68.8 1.6 2 3.4 .2 .01|E401000
spaetzle|Spätzle|Nockerl Beilage|g|Portion 200|172 6.5 29.5 2.7 .5 1.5 .8 .7
gnocchi|Gnocchi||g|Portion 200;Packung 500|140 3.6 29.1 .5 .4 1.9 0 1.05|K270032
semmelknoedel|Semmelknödel|Beilage|g|Stück 100|179 7.5 21.7 6.6 2.5 1.5 1.5 1.17|X980112
kknoedel|Erdäpfelknödel (Kartoffelknödel)|Klöße Beilage|g|Stück 90|105 3.8 19.3 1 .6 1.8 .3 .3|X677042
couscous|Couscous, gekocht|Beilage|g|Portion 180|156 4.9 31.1 .7 .5 2.8 .1 .01|C119232
bulgur|Bulgur, gekocht|Beilage|g|Portion 180|152 5.5 29.1 .9 .8 3 .1 .01|C119132
quinoa|Quinoa, gekocht|Beilage|g|Portion 180|104 3.5 16.9 1.8 .5 3.1 .2 .01|C118032
polenta|Polenta, gekocht|Maisgrieß Beilage|g|Portion 200|114 1.7 12.4 6 .3 1.9 .7 .39|C526000
linsen|Linsen, gekocht|Hülsenfrüchte|g|Portion 200;Dose 265|119 9.1 15.5 .7 .5 7.2 .1 0|H730132
linsentrocken|Rote Linsen, trocken|Hülsenfrüchte roh|g|Portion 80|334 25.6 48.8 2.2 1.2 8.5 .4 .02|H730000
kichererbsen|Kichererbsen aus der Dose|Hülsenfrüchte|g|Portion 130;Dose 265|136 7.5 15.5 2.7 1.2 9.8 .4 .56|H720902
kidneybohnen|Kidneybohnen aus der Dose|Bohnen Hülsenfrüchte|g|Portion 130;Dose 255|128 8.5 15.1 1 .9 11.2 .1 .62|H742902
bakedbeans|Baked Beans|Bohnen Tomatensauce|g|Portion 200;Dose 415|94 5.1 12.9 1.3 3.5 4.1 .1 .81|H900900
edamame|Edamame|Sojabohnen|g|Portion 100|146 13 6.2 6.8 1.3 4.2 .8 .04|G750100
semmel|Semmel (Brötchen)|Kaisersemmel Weizenbrötchen Weckerl Gebäck|g|Stück 55;halbe 28|280 10.1 54 1.8 3.1 3.6 .4 1.83|B511000
vkweckerl|Vollkornweckerl (Vollkornbrötchen)|Gebäck|g|Stück 65|282 9.9 48 3.2 1.5 10.7 .9 1.46|B401000
kornspitz|Kornspitz|Gebäck|g|Stück 65|280 10 46 5 2 5.5 .7 1.5
schwarzbrot|Schwarzbrot (Mischbrot)|Bauernbrot Roggenbrot Hausbrot|g|Scheibe 50;dünne 35|218 7.4 42 1 1.3 6.1 .3 1.47|B271000
vkbrot|Vollkornbrot|Brot|g|Scheibe 50|210 7.2 38 1 .8 10 .1 1.2|B101000
weissbrot|Weißbrot|Brot|g|Scheibe 30|272 8.7 50.5 3 4 4 .7 1.42|B311000
eiweissbrot|Eiweißbrot|Proteinbrot Low Carb Brot|g|Scheibe 45|226 23.4 11 8.2 3.9 6.5 .9 .97|B881100
toast|Toastbrot|Brot|g|Scheibe 25|261 8.3 46.8 3.6 3.7 3.9 2.2 1.5|B314000
vktoast|Vollkorntoast|Brot|g|Scheibe 28|249 8.8 41 3.7 1.6 7.9 1.2 1.2|B111200
baguette|Baguette|Weißbrot Brot|g|Stück 60;ganzes 250|253 8.3 50 1.3 1.5 3.7 .3 1.6|B781200
ciabatta|Ciabatta|Brot|g|Stück 60|265 8.5 49 3.2 1.8 2.8 .5 1.4
knaeckebrot|Knäckebrot|Brot|g|Scheibe 11|327 9.4 59.3 1.4 1.9 19.9 .2 1.33|B6A2100
brezel|Laugenbrezel|Breze Laugenstange Laugengebäck|g|Stück 85|282 9.1 50 4.1 1.4 3.7 1 2.81|B723000
croissant|Croissant|Kipferl Gebäck|g|Stück 60|426 8 44 23.6 7.2 2.6 13.5 .87|D771600
fladenbrot|Fladenbrot|Pide Brot|g|Viertel 100|248 8.2 47 2.3 .3 3.3 .2 1.26|B782100
naan|Naan|Brot indisch|g|Stück 90|292 9 48 7 3.5 2.5 1.2 1
wrap|Tortilla-Wrap|Weizentortilla|g|Stück 62|296 8.8 46.6 7.8 1.3 1.2 2.8 1.54|B783012
reiswaffel|Reiswaffeln||g|Stück 8|371 8 77.5 2.4 .4 3.6 .4 .01|C532700
maiswaffel|Maiswaffeln||g|Stück 8|389 8 79.4 3.9 0 2.2 .5 .26|C533100
zwieback|Zwieback||g|Stück 10|414 11.1 72.2 7.9 13.3 4.6 1.9 .67|D038000
burgerbun|Burgerbrötchen|Hamburgerbrötchen Bun|g|Stück 55|280 9 49.5 4.6 7 2.6 1 1.1
brioche|Briochekipferl|Milchweckerl Milchbrötchen Gebäck süß|g|Stück 55|337 8.9 48 11.5 10.8 3 6.5 .1|D7A5400
striezel|Striezel (Hefezopf)|Germstriezel Osterpinze|g|Scheibe 50|349 8.9 60 7.1 14.8 4.1 4 .08|D4A6100
golatsche|Topfengolatsche|Quarktasche Plunder Gebäck süß|g|Stück 100|398 9.6 43 20.2 11.6 2.1 10.5 .78|D7A7500
nussschnecke|Nussschnecke|Nusskipferl Plunder Gebäck süß|g|Stück 90|386 8.9 44.7 18.3 16.9 3.4 5.6 .11|D7A5100
krapfen|Krapfen (Berliner)|Faschingskrapfen Donut|g|Stück 70|329 6.2 44 13.7 15.6 2.4 6.9 .4|D7A6200
muffin|Schokomuffin|Kuchen|g|Stück 80|361 7.4 43.5 16.5 21.8 4.4 9.8 .39|D400400
haferflocken|Haferflocken|Müsli Frühstück|g|Portion 50;EL 10|348 13.2 53.3 6.7 .7 11 1.3 0|C133000
muesli|Müsli ohne Zucker|Früchtemüsli Frühstück|g|Portion 60;EL 12|327 9 55.9 4.9 22.3 10.5 1.2 .04|C512300
knuspermuesli|Knuspermüsli|Crunchy Granola Frühstück|g|Portion 50|410 7.9 59.2 14.1 27.4 7.1 7.1 .42|C514400
cornflakes|Cornflakes|Frühstück|g|Portion 30|376 7.2 83 .8 .7 4.1 .1 .15|C515400
schokomuesli|Schoko-Cerealien|Nesquik Frühstück|g|Portion 30|371 7.9 75.3 2.8 26.6 5.4 .8 .55|C534300
porridge|Porridge mit Milch|Haferbrei Frühstück|g|Schüssel 300|134 6.3 15 4.9 4.2 2.2 2.5 .11|X9A2100
honig|Honig||g|TL 10;EL 20|305 .4 74.1 0 70.8 0 0 .01|S120000
marmelade|Marmelade|Konfitüre|g|TL 10;EL 20|234 .4 56.3 .2 56.3 1.1 0 .01|S132000
nutella|Nuss-Nougat-Creme|Nutella Schokoaufstrich|g|TL 12;EL 20|530 6.9 54.8 30.6 53.1 3.5 9.2 .07|S145000
erdnussbutter|Erdnussbutter|Erdnussmus|g|TL 10;EL 20|606 24.1 16.1 47.8 11.7 7.4 15.7 .79|H880200
butter|Butter||g|fürs Brot 10;TL 5|747 .6 .6 82.5 .6 0 55.7 .03|Q630000
margarine|Margarine||g|fürs Brot 10|718 .1 .2 79.6 .2 0 22.9 .22|Q400000
milch|Vollmilch|3,5 %|ml|Glas 200;Schuss 30|62 3.5 4 3.5 4 0 2.2 .09|M111300
milchhalb|Milch 1,5 %|fettarme Milch Leichtmilch|ml|Glas 200;Schuss 30|44 3.5 3.9 1.5 3.9 0 1 .09|M111200
magermilch|Magermilch||ml|Glas 200|34 3.4 4.8 .1 4.8 0 0 .13|M111100
haferdrink|Haferdrink|Hafermilch|ml|Glas 200;Schuss 30|41 .7 7.2 1 7 .4 .1 .12|C660300
sojadrink|Sojadrink, ungesüßt|Sojamilch|ml|Glas 200|30 3.2 .4 1.3 .4 1.8 .2 .06|H841100
mandeldrink|Mandeldrink, ungesüßt|Mandelmilch|ml|Glas 200|24 .9 .2 2.2 .2 .1 .2 .13|H800000
joghurt|Joghurt, natur 3,5 %|Naturjoghurt|g|Becher 180;EL 25|67 4 4.1 3.5 4.1 0 2.3 .1|M141300
joghurthalb|Joghurt, natur 1,5 %|Naturjoghurt fettarm leicht|g|Becher 180;EL 25|62 5 6 1.6 5.8 0 .9 .14|M141200
fruchtjoghurt|Fruchtjoghurt|Joghurt|g|Becher 180|96 3 13 3 12.1 1.1 1.9 .1|M241300
griechjoghurt|Griechischer Joghurt 10 %|Joghurt|g|Portion 150;EL 30|126 5 4 10 4 0 6.6 .1
sojajoghurt|Sojajoghurt natur|vegan|g|Portion 150|44 4.2 .3 2.7 .2 0 .5 .09|H844000
skyr|Skyr natur||g|Portion 150;Becher 450|64 10.3 3.2 .8 3.1 .2 .5 .08|M710100
topfen|Magertopfen (Magerquark)|Quark|g|Portion 125;Packung 250;EL 30|66 11.8 3.7 .2 3.7 0 .1 .08|M713100
topfen20|Topfen 20 % (Quark)||g|Portion 125;Packung 250|110 12.2 3 5.1 3 0 2.8 .09|M713300
huettenkaese|Hüttenkäse|Körniger Frischkäse Cottage Cheese|g|Portion 100;Becher 200|109 13.3 3.6 4.3 3.6 0 2.2 .57|M711300
frischkaese|Frischkäse|Philadelphia Gervais Streichkäse|g|fürs Brot 25;EL 25|252 6.6 3.7 23.2 3.7 0 14.8 .71|M710800
frischkaesel|Frischkäse, light|Philadelphia Streichkäse|g|fürs Brot 25|165 12.4 3.4 11 3.4 0 7.2 .54|M820500
obers|Schlagobers (Sahne)|Schlagsahne|g|EL 15;Becher 250|363 2.2 3 38 3 0 24.3 .08|M173900
kochobers|Kochobers 15 % (Kochsahne)|Sahne Cremefine|g|EL 15;Becher 250|163 2.9 4 15 4 0 9.8 .1
sauerrahm|Sauerrahm (saure Sahne)||g|EL 25;Becher 250|161 3 3.6 15 3.5 0 10 .1
cremefraiche|Crème fraîche||g|EL 20;Becher 125|265 2.4 2.5 27 2.5 0 18.5 .08|M176800
kakao|Kakao mit Milch|heiße Schokolade|ml|Häferl 250;Glas 200|78 3.7 7.6 3.5 7.5 .4 2.3 .1|M206300
buttermilch|Buttermilch||ml|Glas 250|39 3.2 4.7 .6 4.7 0 .4 .09|M150000
ayran|Ayran||ml|Becher 250|39 2.3 2.7 2 2.7 0 1.3 .64|M2S8300
kefir|Kefir||ml|Glas 250|63 3.2 4.1 3.5 4.1 0 2.3 .12|M130300
pudding|Pudding|Vanillepudding Schokopudding Dessert|g|Becher 150|107 3.3 16.1 3.2 10.7 .1 2 .15|Y861653
milchreis|Milchreis||g|Becher 200;Portion 250|140 4.9 22.4 3.2 5.3 .6 2 .11|X810033
griessbrei|Grießbrei|Grießkoch|g|Portion 250|100 4.3 12.9 3.4 6.7 .3 2.1 .1|X951113
eis|Eiscreme|Vanilleeis Speiseeis|g|Kugel 60;Portion 120|194 2.4 22.6 10.2 18.1 .3 7.4 .1|S241000
fruchteis|Fruchteis|Sorbet Zitroneneis|g|Kugel 60|128 .3 30.3 .1 28.8 .6 0 .01|S220000
eisstiel|Eis am Stiel mit Schokolade|Magnum|g|Stück 85|326 4.9 30.1 20.1 27 1.9 11.2 .14|S241600
gouda|Gouda|Käse Schnittkäse Edamer|g|Scheibe 25|379 22.5 0 31.6 0 0 22.5 2.17|M402600
emmentaler|Emmentaler|Käse Hartkäse|g|Scheibe 25|374 27.5 0 29.1 0 0 20.2 .53|M304600
bergkaese|Bergkäse|Käse Hartkäse|g|Scheibe 25|423 26.9 0 34.8 0 0 16.5 .99|M302700
kaeselight|Käse light, 17 % Fett|Schnittkäse|g|Scheibe 25|266 27.9 0 16.8 0 0 11.6 1.27|M400400
mozzarella|Mozzarella|Käse|g|Kugel 125;Portion 60|259 17.1 0 21 0 0 14.3 .47|M032100
feta|Schafkäse (Feta)|Käse Hirtenkäse|g|Portion 50;Packung 200|284 15.7 0 24.1 0 0 16.1 2.39|M012200
camembert|Camembert|Käse Brie Weichkäse|g|Stück 30|313 20.1 .1 25.7 .1 0 15 1.67|M602700
parmesan|Parmesan|Käse Grana Padano|g|EL gerieben 8;Stück 20|391 35.6 .1 27.4 .1 0 17.8 1.67|M306400
schmelzkaese|Schmelzkäse|Scheiblettenkäse Streichkäse|g|Scheibe 20|284 11.8 5.3 23.7 5.3 0 16 2.31|M810600
halloumi|Halloumi|Grillkäse Käse|g|Portion 80|315 21.5 .1 25.1 0 0 14.8 1.57|M524500
ricotta|Ricotta|Käse|g|EL 30;Portion 100|159 8.6 3.4 12.3 3.4 0 8.2 .46|M741600
mascarpone|Mascarpone||g|EL 30|395 4.5 3.4 40.3 3.4 0 27 .11|M7A6800
liptauer|Liptauer|Brotaufstrich|g|fürs Brot 30|220 7.5 3.5 19.5 3 .5 12.5 1.2
ei|Ei, gekocht|Eier Frühstücksei|g|Stück 55|144 14.1 .3 9.6 .3 0 2.6 .38|E111132
spiegelei|Spiegelei|Eier|g|Stück 55|210 13.4 .4 17.2 .4 0 3.1 .96|Y710142
eierspeise|Eierspeise (Rührei)|Eier Omelett|g|2 Eier 130;3 Eier 195|203 12.9 .4 16.6 .4 .1 3 .7|Y720143
eiklar|Eiklar (Eiweiß vom Ei)|Eiweiß|g|Stück 33|42 9.9 .4 0 .4 0 0 .46|E113100
huhnroh|Hühnerbrust, roh|Hähnchen Hendl Filet Fleisch|g|Portion 150;Stück 180|109 21.8 0 2.4 0 0 .5 .15|V4A6100
huhn|Hühnerbrust, gebraten|Hähnchen Hendl Filet Fleisch|g|Portion 130|148 31.2 0 2.6 0 0 .6 .17|V4A6162
huehnerkeule|Hühnerkeule, gegrillt|Haxerl Hähnchen Hendl Fleisch|g|Stück 110|200 26.2 0 10.5 0 0 2.3 .27|V4B5172
grillhendl|Grillhenderl|Brathähnchen Hendl Huhn Fleisch|g|halbes 300;Viertel 150|230 22.7 0 15.4 0 .1 2.8 .5|Y560322
pute|Putenbrust, gebraten|Truthahn Fleisch|g|Portion 130|148 33.7 0 1.4 0 0 .5 .14|V486182
faschiertes|Faschiertes gemischt, roh|Hackfleisch Gehacktes Fleisch|g|Portion 125;Packung 500|236 18.8 0 17.8 0 0 7.4 .14|U050100
faschrind|Rinderfaschiertes, roh|Hackfleisch Rind Fleisch|g|Portion 125;Packung 500|224 19.1 0 16.4 0 0 7.4 .14|U010100
faschmager|Mageres Faschiertes, roh|Hackfleisch mager Rind Fleisch|g|Portion 125;Packung 500|146 21 0 6.9 0 0 3.1 .2
steak|Rindersteak, gebraten|Beefsteak Rind Fleisch|g|Stück 180|183 29.1 0 7.4 0 0 2.6 .53|Y184512
rindgekocht|Rindfleisch, gekocht|Tafelspitz Suppenfleisch|g|Portion 150|167 26.2 0 6.9 0 .1 3 .24|Y180512
schnitzelnatur|Schweinsschnitzel natur|Schwein Naturschnitzel Fleisch|g|Stück 130|156 32.4 0 2.9 0 0 .9 .51|Y332212
kotelett|Schweinskotelett|Karree Schwein Fleisch|g|Stück 130|223 27.3 0 12.7 0 0 4.3 .15|U522172
schweinsbraten|Schweinsbraten|Braten Schwein Fleisch|g|Portion 150|264 27.2 0 17.2 0 .1 5.6 .62|Y352212
schweinefilet|Schweinsfilet, gebraten|Lungenbraten Schwein Fleisch|g|Portion 150|144 28.9 0 3.2 0 0 1 .14|U511182
lamm|Lammfleisch, gebraten|Lamm Fleisch|g|Portion 150|253 24.1 0 17.4 0 0 7.9 .17|U727182
ente|Ente, gebraten|Fleisch|g|Portion 200|264 33.1 0 14.6 0 0 4.8 .15|V464182
leber|Leber, gebraten|Fleisch|g|Portion 125|170 21.1 9.2 5.4 0 .2 1.4 .53|Y173113
schinken|Schinken, gekocht|Beinschinken Kochschinken Wurst|g|Scheibe 18|130 22.5 .7 3.7 .7 0 1.3 2.26|W424000
rohschinken|Rohschinken|Prosciutto Schinkenspeck Serrano|g|Scheibe 12|270 24.1 .1 18.9 .1 0 6.7 4.64|U682700
speck|Speck|Bauchspeck Bacon|g|Scheibe 12;Portion 30|304 16.6 .5 26.2 .5 0 9.4 4.5|W411300
salami|Salami|Wurst|g|Scheibe 6;Portion 30|374 23.5 0 30.9 0 0 12.3 2.92|W140000
extrawurst|Extrawurst|Lyoner Fleischwurst Pariser Wurst|g|Scheibe 15;Portion 50|281 12.2 .2 25.5 .2 0 9 2.01|W231100
putenschinken|Putenschinken|Putenwurst Truthahn|g|Scheibe 15|105 20.5 1.2 2 .8 0 .6 2.1
leberkaese|Leberkäse|Fleischkäse|g|Scheibe 130|295 11.8 .2 27.4 0 .1 9.2 1.5|W256100
frankfurter|Frankfurter (Wiener Würstel)|Würstchen Wurst|g|Paar 140;Stück 70|289 12.9 0 26.1 0 0 9.2 2.04|W211200
kaesekrainer|Käsekrainer|Wurst|g|Stück 150|309 14 1.5 27.5 .8 0 11.5 2.2
bratwurst|Bratwurst|Grillwurst|g|Stück 120|292 15.2 .1 25.6 0 .1 6.5 1.94|W222100
debreziner|Debreziner|Würstel Wurst|g|Paar 140|299 14 1 26.5 .6 0 10.3 2.3
leberwurst|Leberstreichwurst|Leberwurst Streichwurst|g|fürs Brot 25|321 13 2 29 1 0 10.5 1.9
kantwurst|Kantwurst, Landjäger|Dauerwurst Hauswürstel|g|Portion 40;Paar 100|436 23.5 1 37.5 .8 0 14.5 4.1
lachs|Lachsfilet, roh|Fisch Lachs|g|Filet 125|180 19.9 0 11.2 0 0 2.4 .08|T410100
raeucherlachs|Räucherlachs|Fisch|g|Portion 50;Packung 100|170 21.2 .2 9.2 .2 0 1.7 2.92|T410600
thunfisch|Thunfisch im eigenen Saft|Fisch Dose|g|Dose 130|95 22.9 0 .4 0 0 .2 .9|T121902
thunfischoel|Thunfisch in Öl, abgetropft|Fisch Dose|g|Dose 130|207 28.3 0 10.4 0 0 1.8 .84|T121702
forelle|Forelle, roh|Fisch|g|ganze 200;Filet 120|156 21.6 0 7.6 0 0 1.4 .11|T422100
kabeljau|Kabeljau, Seelachs|Fisch Dorsch Seehecht|g|Filet 150|79 17.8 0 .8 0 0 .2 .18|T204100
fischstaebchen|Fischstäbchen|Fisch|g|Stück 30;Portion 150|206 13.8 16.3 9.3 1.1 .9 1.3 .71|T930162
garnelen|Garnelen|Shrimps Scampi Meeresfrüchte|g|Portion 100|87 18.6 0 1.4 0 0 .3 .36|T753100
hering|Matjeshering|Fisch Hering|g|Filet 80|272 16 0 22.6 0 0 4.1 6.25|T103100
sardinen|Sardinen in Öl, abgetropft|Fisch Dose|g|Dose 90|222 24.1 0 13.9 0 0 2.4 .92|T105702
makrele|Makrele, geräuchert|Fisch|g|Filet 100|338 18.9 0 29.2 0 0 7.2 1.8|T107600
calamari|Calamari, gebacken|Tintenfisch Fisch|g|Portion 200|185 12.5 10.3 10 .2 .8 1.1 .73|Y686132
sushi|Sushi|Maki Nigiri Fisch|g|Stück 25;8 Stück 200|126 7.3 16.4 3.2 .4 .8 .7 .15|Y627112
tofu|Tofu natur|vegan Soja|g|Portion 125;Packung 200|115 15.5 0 5.6 0 1.3 .9 .03|H861000
raeuchertofu|Räuchertofu|vegan Soja|g|Portion 100;Packung 200|172 17.5 1.8 10.2 .7 1.4 1.6 1
sojagranulat|Sojagranulat, trocken|vegan Sojaschnetzel|g|Portion 40|351 50.2 13.5 6.7 13.5 18.1 1 0|H765000
seitan|Seitan|vegan|g|Portion 100|199 28.4 4 7.2 .5 2.1 .7 1.63|C558000
veggieburger|Gemüselaibchen, Veggie-Burger|vegetarisch vegan Patty|g|Stück 100|217 14 9.5 12.5 1.5 5 1.6 1.2
falafel|Falafel|Kichererbsen vegan|g|Stück 25;Portion 125|193 8.9 17 8 1.7 7.5 1.1 1.26|Y9A1050
hummus|Hummus|Kichererbsen Aufstrich vegan|g|EL 25;Becher 200|324 5.9 8 28.5 .7 5.9 3.5 .98|H960000
whey|Proteinpulver (Whey)|Eiweißpulver Proteinshake|g|Portion 30|388 76 7.5 5.8 5.5 .6 3.5 .5
proteinriegel|Proteinriegel|Eiweißriegel|g|Riegel 55|372 32 30 11.8 4 9 6.3 .6
proteindrink|Proteindrink, fertig|Proteinshake Eiweißshake|ml|Flasche 330|60 8.6 4.8 .7 4.5 .3 .4 .1
walnuss|Walnüsse|Nüsse|g|Handvoll 30;Stück 5|721 16.1 3 70.6 2.7 4.6 6.5 0|H120100
mandeln|Mandeln|Nüsse|g|Handvoll 30|544 22.3 3.9 46.6 3.6 10 4 .01|H210100
haselnuss|Haselnüsse|Nüsse|g|Handvoll 30|667 16.2 4.2 63.3 3.9 7.6 5.3 0|H130100
cashew|Cashewkerne|Nüsse|g|Handvoll 30|618 21 26 47.1 6.2 3 9.3 .03|H170100
erdnuesse|Erdnüsse, gesalzen|Nüsse|g|Handvoll 30|614 28.7 9.9 49.2 4.9 8.3 7.7 .96|H110700
pistazien|Pistazien|Nüsse|g|Handvoll 30|599 20.8 7.6 51.6 6.6 10.6 6.1 .73|H250100
studentenfutter|Studentenfutter|Nüsse Trockenobst Mix|g|Handvoll 30|485 12.3 32.3 32.2 29.6 6.2 4.3 .02|H810000
kuerbiskerne|Kürbiskerne|Samen|g|EL 10;Handvoll 25|588 35.5 2.8 46.3 1.3 8.7 7.7 .07|H310100
sonnenblumenkerne|Sonnenblumenkerne|Samen|g|EL 10|564 26.1 4.8 47.6 3.5 5.8 4.8 0|H430100
leinsamen|Leinsamen|Samen|g|EL 10|470 22.3 1.7 36.5 1.2 22.7 3.6 .14|H410100
chia|Chiasamen|Samen|g|EL 12|479 22.1 3.7 32.8 .5 40.2 3.5 0|H480100
sesam|Sesam|Samen|g|EL 10|565 20.9 1.4 50.4 1.2 11.2 7.5 .11|H420100
kokosraspeln|Kokosraspeln|Kokosflocken|g|EL 6|642 6 7 62 6.8 16 55 .1
olivenoel|Olivenöl|Öl|g|EL 10;TL 5|899 0 0 99.9 0 0 12 0|Q120000
rapsoel|Öl (Raps, Sonnenblume)|Speiseöl Pflanzenöl|g|EL 10;TL 5|900 0 0 100 0 0 7.2 0|Q180000
kernoel|Kürbiskernöl|Kernöl Öl|g|EL 10;TL 5|900 0 0 100 0 0 16.6 0|Q250000
mayo|Mayonnaise|Mayo Sauce|g|EL 15|750 1.5 2.3 81.2 2.3 .6 6.9 .91|Q991000
mayolight|Mayonnaise, light|Mayo Sauce|g|EL 15|265 .6 9 25 4 .3 2.2 1.7
ketchup|Ketchup|Sauce|g|EL 17|98 1.4 21.2 .1 20.8 1.8 0 1.9|R141100
senf|Senf|Sauce|g|TL 10|111 5.5 2.9 7 2.8 4.5 .5 3.27|R132000
sojasauce|Sojasauce|Sauce|g|EL 15|66 6.3 5.5 .9 4.9 1.1 .3 11.53|R143000
pesto|Pesto|Sauce Basilikum|g|EL 20|437 5 6 43 3 2 7 2.9
tomatensauce|Tomatensauce|Sugo Sauce Passata|g|Portion 125|55 1.1 3.5 3.6 3.5 1.3 .3 .59|X331353
bratensaft|Natursauce (Bratensaft)|Soße|g|Portion 60;EL 15|76 1.1 5.5 5.4 0 .4 .4 .64|X330043
dressing|Salatdressing (Joghurt, French)|Salatsauce Sauce|g|Portion 30;EL 15|231 1 8 21.5 6.5 .3 2 1.6
essigoel|Essig-Öl-Dressing|Salatsauce Marinade|g|Portion 25;EL 12|417 .1 3 45 2.8 0 6 1.2
guacamole|Guacamole|Avocado Dip|g|EL 25;Portion 60|113 1.4 2 10.2 2 3.7 2.1 .45|X389000
tzatziki|Tzatziki|Dip Joghurt|g|EL 25;Portion 100|81 2.4 3.5 6 3.5 .6 3.9 .31|X476512
kraeuterbutter|Kräuterbutter||g|Portion 10|618 1.3 .9 67.3 .9 1.1 43.1 .23|Y790160
zucker|Zucker||g|TL 5;Würfel 3|400 0 100 0 100 0 0 .01|S111000
schokolade|Milchschokolade|Schoko Süßes|g|Rippe 20;Tafel 100|532 6.8 54 31.3 52.8 3.3 18.8 .19|S530000
schokodunkel|Dunkle Schokolade, 70 %|Zartbitter Bitterschokolade Süßes|g|Rippe 20;Stück 10|563 9.1 33.7 41.3 30 10.1 25 .02|S570000
gummibaeren|Gummibärchen|Fruchtgummi Süßes|g|Handvoll 25;Packung 200|312 4.8 70.7 .3 56.7 1 0 .14|S361000
chips|Kartoffelchips|Chips Knabberei|g|Handvoll 25;Packung 150|526 5.5 45.9 34.3 1.5 4.8 2.9 1.59|K280100
salzstangen|Salzstangen (Soletti)|Knabberei Salzbrezeln|g|Handvoll 25|389 11.5 73.7 4.3 2.4 4.2 .4 4.03|D064000
popcorn|Popcorn, gesalzen|Knabberei Kino|g|Portion 50|395 7.5 54.7 14.7 1.2 6.7 6.1 1.54|C518000
kekse|Butterkekse|Kekse Süßes|g|Stück 5;Portion 30|456 7.5 68.9 16.1 27.1 2.4 9.9 .82|D630400
schnitten|Neapolitaner-Schnitten|Mannerschnitten Waffeln Süßes|g|Stück 8;Packung 75|524 7.6 52.6 30.6 42.2 3.6 11.5 .25|S582100
schokoriegel|Schokoriegel|Snickers Mars Twix Süßes|g|Riegel 50|497 5.5 65.7 21.4 43.9 2.1 12.9 .59|S581400
muesliriegel|Müsliriegel||g|Riegel 25|428 8.4 58.5 15.4 18.7 6.1 4.3 .36|S830000
apfelstrudel|Apfelstrudel|Mehlspeise Kuchen|g|Stück 150|220 3.3 30.4 8.6 15.6 3.5 4.4 .09|D540200
topfenstrudel|Topfenstrudel|Mehlspeise Kuchen|g|Stück 150|300 11.1 34.1 12.6 13 1.9 7.4 .12|D540400
sachertorte|Sachertorte|Schokoladentorte Torte Mehlspeise Kuchen|g|Stück 110|352 5.9 41 17.6 33.6 2.7 10.1 .16|D300200
cremetorte|Cremetorte|Sahnetorte Schwarzwälder Torte Mehlspeise Kuchen|g|Stück 130|299 5.4 26.7 18.9 17.4 .5 11.3 .15|D311200
gugelhupf|Gugelhupf (Rührkuchen)|Marmorkuchen Kuchen Mehlspeise|g|Stück 75|393 7.4 48.4 18.4 20.6 2 10.9 .5|D422600
topfentorte|Topfentorte (Käsekuchen)|Cheesecake Torte Kuchen Mehlspeise|g|Stück 130|261 8.4 28.9 12.1 17.5 .7 6.6 .19|D480200
obstkuchen|Obstkuchen|Zwetschkenfleck Marillenkuchen Kuchen Mehlspeise|g|Stück 120|220 3.8 27.8 10 14.6 2.1 5.9 .17|D131200
vanillekipferl|Vanillekipferl|Weihnachtskekse Kekse|g|Stück 9|543 8.5 51.4 33 27.6 3.4 15.9 .02|D753500
lebkuchen|Lebkuchen|Weihnachtskekse Süßes|g|Stück 25|399 6.7 64.6 11.5 40.8 3.9 6.6 .23|D650600
palatschinke|Palatschinke mit Marmelade|Pfannkuchen Crêpe Mehlspeise|g|Stück 110|263 7.4 33.1 10.8 8.7 1.9 1.9 .29|Y818162
kaiserschmarrn|Kaiserschmarrn|Mehlspeise|g|Portion 300|250 8.1 23.4 13.2 7.4 1.4 2.3 .18|Y890342
germknoedel|Germknödel|Hefekloß Mehlspeise|g|Stück 200|287 7.1 41 9.7 13.9 3.3 1.2 .21|X985162
marillenknoedel|Marillenknödel|Topfenknödel Obstknödel Mehlspeise|g|Stück 100|133 5.6 18.4 3.5 11 1.3 2 .15|Y881743
zwetschkenknoedel|Zwetschkenknödel|Obstknödel Mehlspeise|g|Stück 100|165 2.3 20.9 7.7 8.8 1.6 5 .3|X6A5020
buchteln|Buchteln|Wuchteln Mehlspeise|g|Stück 60|331 7.3 46 12.5 8.5 2.8 7.5 .07|D741400
scheiterhaufen|Scheiterhaufen|Auflauf Mehlspeise|g|Portion 250|168 4.9 25.1 4.9 16 1.8 2.2 .39|Y824243
tiramisu|Tiramisu|Dessert Nachspeise|g|Portion 130|313 5.4 30 18.2 21 1.2 11.5 .21|Y8D5010
kaffee|Kaffee, schwarz|Verlängerter Espresso Filterkaffee|ml|Tasse 150;Espresso 30|1 .1 0 0 0 .3 0 .01|N410100
kaffeemilch|Kaffee mit Milch|Verlängerter braun Milchkaffee|ml|Tasse 180|13 .8 1.2 .5 1.2 0 .3 0
cappuccino|Cappuccino, Melange|Kaffee Wiener Melange|ml|Tasse 180|50 2.9 3.2 2.8 3.2 .1 1.8 .07|N414000
latte|Caffè Latte, Latte macchiato|Kaffee Milchkaffee|ml|Glas 300|50 2.9 3.2 2.8 3.2 .1 1.8 .07|N418000
eiskaffee|Eiskaffee, fertig|Kaffee Latte Becher|ml|Becher 250|76 2.8 7.9 3.7 7.9 .1 2.2 .07|M208000
tee|Tee, ungesüßt|Kräutertee Schwarztee Früchtetee grüner schwarzer|ml|Häferl 250|0 0 0 0 0 0 0 .01|N630000
eistee|Eistee|Limonade|ml|Glas 250;Flasche 500|25 0 6.2 0 6.2 0 0 .04|N019000
orangensaft|Orangensaft|Saft|ml|Glas 200;Glas 250|41 .8 8.5 0 8.5 .3 0 .01|F603600
apfelsaft|Apfelsaft|Saft|ml|Glas 200;Glas 250|44 .1 10.6 0 9.6 .3 0 .01|F110600
apfelgespritzt|Apfelsaft gespritzt|Apfelschorle Saft|ml|Glas 250;großes 500|26 .1 6.1 0 5.6 .2 0 .01|N256000
multisaft|Multivitaminsaft|Saft Traubensaft|ml|Glas 200|48 .4 10.6 .1 10 .3 0 .01|F014600
smoothie|Smoothie|Saft|ml|Flasche 250|57 .7 11 .3 10.3 1.9 0 .01|F032600
cola|Cola|Coca-Cola Pepsi Limonade|ml|Glas 250;Dose 330;Flasche 500|41 0 10.3 0 10.3 0 0 0|N330000
colazero|Cola light, Cola zero|Coca-Cola zuckerfrei Limonade|ml|Glas 250;Dose 330;Flasche 500|0 0 0 0 0 0 0 0|N331000
limo|Limonade|Almdudler Fanta Sprite Kracherl|ml|Glas 250;Dose 330;Flasche 500|37 .1 8.9 0 8.9 .1 0 .01|N312000
energydrink|Energydrink|Red Bull|ml|Dose 250;große Dose 500|46 .2 11 0 11 0 0 .1
wasser|Wasser|Mineralwasser Leitungswasser Sodawasser|ml|Glas 250;Flasche 500|0 0 0 0 0 0 0 .01|N120000
sirup|Sirup, mit Wasser gemischt|Verdünnungssaft Himbeerwasser Holler|ml|Glas 250|32 0 8 0 8 0 0 0
isodrink|Isotonisches Getränk|Sportgetränk Iso|ml|Flasche 500|18 .1 4.2 0 4.2 0 0 .01|N259000
bier|Bier|Lager Märzen Pils Alkohol|ml|Krügerl 500;Seidl 300;Dose 500|42 .5 2.2 0 .2 0 0 0|P162000
bierfrei|Bier, alkoholfrei||ml|Flasche 500;Seidl 300|18 .4 3.7 0 1.6 0 0 0|P163100
radler|Radler|Bier Alkohol|ml|Flasche 500;Seidl 300|38 .2 5.7 0 4.7 0 0 .01|P192000
rotwein|Rotwein|Wein Alkohol|ml|Achterl 125;Viertel 250|70 .2 .7 0 .7 0 0 0|P2A3000
weisswein|Weißwein|Wein Alkohol|ml|Achterl 125;Viertel 250|64 .1 .3 0 .3 0 0 .01|P210000
sekt|Sekt, Prosecco|Schaumwein Champagner Alkohol|ml|Glas 100|75 0 2.1 0 2.1 0 0 .01|P2A6000
spritzer|Weißer Spritzer|Gespritzter Weinschorle Alkohol|ml|Glas 250|33 .1 .2 0 .2 0 0 .01|P285000
aperol|Aperol Spritz|Cocktail Alkohol|ml|Glas 250|76 .1 8.5 0 8 0 0 0
gintonic|Gin Tonic|Cocktail Longdrink Alkohol|ml|Glas 250|55 0 5.4 0 5.4 0 0 0|P9A4000
schnaps|Schnaps, Wodka, Rum|Whisky Obstler Alkohol|ml|Stamperl 20;doppelt 40|225 0 0 0 0 0 0 0|P712000
likoer|Likör|Alkohol|ml|Stamperl 20;doppelt 40|294 .1 31.8 0 31.8 0 0 .07|P530000
gluehwein|Glühwein, Punsch|Alkohol|ml|Häferl 200|96 .2 8.2 0 8.2 .1 0 .01|P281000
schnitzel|Wiener Schnitzel|paniert gebacken Schwein Kalb Fleisch Gericht|g|Stück 180|220 22.6 7.6 10.6 .7 .7 1.5 .53|Y332132
huhnschnitzel|Hühnerschnitzel, paniert|gebacken Hähnchen Gericht|g|Stück 160|186 20.9 6.6 8.1 .6 .6 1 .42|Y591112
cordonbleu|Cordon bleu|paniert gebacken Gericht|g|Stück 200|215 21.9 4.7 11.9 .4 .4 3.3 .76|Y332832
backhendl|Backhendl|gebacken Hähnchen paniert Gericht|g|Portion 250|311 18.3 4.5 24.2 .5 .4 6.4 .54|Y561422
gulasch|Rindsgulasch|Gulasch Gericht|g|Teller 350|124 12.9 4.2 5.9 3.6 1 1.7 .22|Y1A1000
szegediner|Szegediner Gulasch (Krautfleisch)|Gulasch Gericht|g|Portion 350|89 7.8 3.1 4.3 3 1.9 .7 .62|Y341113
reisfleisch|Reisfleisch|Gericht|g|Portion 350|191 6.9 14 11.6 1.1 1.3 4.4 .48|X890733
laibchen|Faschierte Laibchen (Frikadellen)|Buletten Fleischlaberl Gericht|g|Stück 90|269 18.6 4.5 19.5 .9 .5 5.6 .63|Y036122
krautroulade|Krautroulade (Kohlroulade)|Gericht|g|Stück 250|107 5.1 4 7.4 2.9 1.8 1.8 .38|X538212
gefpaprika|Gefüllte Paprika mit Sauce|Gericht|g|Portion 350|139 5.7 8 9.1 3.6 1.2 2 .39|X554333
kaesespaetzle|Käsespätzle|Kasnocken Gericht|g|Portion 350|217 9.5 21.5 10 1.5 1.3 5.5 1
krautfleckerl|Krautfleckerl|Gericht|g|Portion 350|143 4.4 20.6 4.3 4 2.3 .9 .7
schinkenfleckerl|Schinkenfleckerl|Gericht|g|Portion 350|204 11.5 19.4 8.6 .5 1.5 1.5 1|X720533
eiernockerl|Eiernockerl|Gericht|g|Portion 350|186 8.5 20.5 7.6 1 1 2.8 .7
groestl|Tiroler Gröstl|Gericht Bauernpfanne|g|Portion 350|216 10.7 9.7 14.6 1.3 1.3 1.8 .28|X651823
linseneintopf|Linseneintopf|Linsen mit Speck Gericht Suppe|g|Teller 350|127 7.5 15.8 2.3 1.8 6.1 .3 .61|X461813
leberkaessemmel|Leberkässemmel|Leberkäse Imbiss|g|Stück 190|282 13.8 18.4 16.6 1.5 1.2 5.9 2.12|X041910
kartoffelsalat|Erdäpfelsalat (Kartoffelsalat)|Beilage|g|Portion 200|83 1.5 11.4 3 1.2 1.5 .3 .27|X1A2010
kartoffelsalatmayo|Kartoffelsalat mit Mayonnaise|Mayonnaisesalat Beilage|g|Portion 200|154 1.6 10.1 11.4 1.1 1.4 1 .38|X1A2020
wurstsalat|Wurstsalat|Gericht|g|Portion 250|203 9.6 .7 17.7 .7 .1 3.2 1.8|X1A7010
klaresuppe|Klare Suppe mit Einlage|Frittatensuppe Grießnockerlsuppe Rindsuppe|g|Teller 300|55 2.1 5.2 2.8 .5 .3 .5 .57|X412513
huehnersuppe|Hühnersuppe|Suppe Nudelsuppe|g|Teller 350|56 5.5 .4 3.5 .4 .5 1.2 .69|X4A1020
griessnockerlsuppe|Grießnockerlsuppe|Suppe|g|Teller 300|32 1.7 3.4 1.3 .3 .2 .7 .61|X411713
leberknoedelsuppe|Leberknödelsuppe|Suppe|g|Teller 300|69 4.7 4 3.7 .5 .3 1.8 .78|X427363
gemuesesuppe|Gemüsesuppe|Suppe Eintopf|g|Teller 350|25 .9 1.9 1.3 1.7 .9 .1 .6|X416713
kuerbissuppe|Kürbiscremesuppe|Suppe|g|Teller 350|69 .9 4 5.2 3.1 1.3 2.9 .42|X445863
tomatensuppe|Tomatensuppe|Suppe|g|Teller 350|44 .5 1.9 3.7 1.5 .5 1.2 .22|X444343
kartoffelsuppe|Erdäpfelsuppe (Kartoffelsuppe)|Suppe Eintopf|g|Teller 350|57 1 9 1.8 1 .6 .1 .46|X449023
bolognese|Spaghetti Bolognese|Nudeln Pasta Gericht|g|Teller 400|164 8.3 13.9 8 1.6 1.2 2.5 .52|X740433
carbonara|Spaghetti Carbonara|Nudeln Pasta Gericht|g|Teller 350|167 9 18.6 6 .6 1 2.4 .8|X740733
nudelntomate|Nudeln mit Tomatensauce|Pasta Spaghetti Napoli Gericht|g|Teller 350|129 4.5 17 4.5 1.9 1.3 .9 .36|X740933
lasagne|Lasagne|Nudeln Pasta Gericht|g|Portion 350|197 9.7 8.9 13.3 3.1 1.2 4.5 .64|X730033
pizza|Pizza Margherita|Gericht Imbiss|g|ganze 350;halbe 175;Stück 90|238 7.8 20 13.6 1.6 1.9 4.2 .69|X912033
pizzasalami|Pizza Salami oder Schinken|Pizza Cardinale Diavolo Gericht Imbiss|g|ganze 380;halbe 190;Stück 95|247 13 15 14.5 1.3 1.5 4.8 1.21|X9A5020
risotto|Risotto|Reis Gericht|g|Teller 300|163 4.9 24.4 4.9 .9 .9 3.2 .52|X850133
currreis|Hühnercurry mit Reis|Hähnchen Curry indisch Gericht|g|Teller 400|131 8 15 4 1.6 1 1.9 .6
gemuesecurry|Gemüsecurry|vegetarisch vegan indisch Gericht|g|Portion 300|88 2.2 7.5 5 3 2 3.2 .7
chili|Chili con Carne|Bohnen Gericht|g|Teller 350|158 9.9 9 7.9 3.1 4.9 2.7 .8|X469753
ramen|Ramen, Nudelsuppe asiatisch|Suppe Pho Gericht|g|Schüssel 500|85 5 9.6 2.8 .8 .8 .9 1
bratnudeln|Gebratene Nudeln, asiatisch|Mie Noodles Gericht|g|Portion 400|163 5.5 22 5.6 2.2 1.6 .8 1
bratreis|Gebratener Reis|Nasi Goreng asiatisch Gericht|g|Portion 350|161 4.8 24 4.8 .9 1 .8 .9
fruehlingsrolle|Frühlingsrolle|asiatisch Snack|g|Stück 60;große 120|280 6.2 28.8 14.6 2.7 4.1 1.1 .47|X9A3030
doener|Döner Kebab|Kebap Imbiss|g|Stück 350|199 13.1 18 7.9 1.1 1.6 1.3 1.58|Y921162
dueruem|Dürüm (Yufka)|Döner Kebab Kebap Wrap Imbiss|g|Stück 350|217 12.5 19.5 9.5 1.9 1.5 3 1.2
hamburger|Hamburger|Burger Fastfood Imbiss|g|Stück 105|247 12.5 29 8.5 6 1.7 3.2 1.1
cheeseburger|Cheeseburger|Burger Fastfood Imbiss|g|Stück 120|256 13.5 27 10 6 1.6 4.6 1.4
burger|Großer Burger|Hamburger Restaurant Imbiss|g|Stück 280|247 13 19 13 4 1.3 4.8 1.1
nuggets|Chicken Nuggets|Hühnernuggets Fastfood Imbiss|g|Stück 18;6 Stück 108|258 14.5 17.5 14 .5 1 1.9 1.1
currywurst|Currywurst|Imbiss|g|Portion 200|202 8.8 8.2 14.7 8 .7 4.9 2.05|Y943032
hotdog|Hotdog|Imbiss|g|Stück 150|231 9.6 17.1 13.3 3 1.7 2.6 2|Y021512
schinkenkaesetoast|Schinken-Käse-Toast|Toast überbacken|g|Stück 130|272 13.5 26 12.2 3 2 6.5 1.7
sandwich|Sandwich|belegtes Brot Weckerl|g|Stück 180|231 10 23 10.5 3 2 3 1.2
burrito|Burrito|mexikanisch Wrap Gericht|g|Stück 350|172 7.5 20 6.3 1.7 2.7 2.5 .9
flammkuchen|Flammkuchen|Quiche Gericht|g|ganzer 250|233 8.7 23 11.3 1.8 1.9 4.4 .8|X934412
gemsalat|Gemischter Salat mit Dressing|Beilagensalat|g|Schüssel 200|67 1.1 3.3 5.2 2.7 1.3 .7 .5
huhnsalat|Salat mit Hühnerstreifen|Backhendlsalat Fitnessteller Gericht|g|Teller 350|96 8.5 3.3 5.2 2.4 1.1 .9 .6
griechsalat|Griechischer Salat|Bauernsalat Feta|g|Portion 300|107 3.8 2.3 8.7 2.2 1 2.6 .51|X203850
gemuesepfanne|Gemüsepfanne|vegetarisch vegan Gericht|g|Portion 300|59 2.2 7 1.9 5.3 2.9 .1 .4|X518233
ofengemuese|Ofengemüse|vegetarisch vegan Gericht|g|Portion 250|76 1.8 7.5 3.8 4.5 2.4 .6 .5
cremespinat|Cremespinat|Rahmspinat Beilage|g|Portion 200|56 3 3.3 3 1.8 1.8 1.6 .7
moussaka|Moussaka|griechisch Auflauf Gericht|g|Portion 350|157 6.1 7.5 11 2.8 1.1 4.1 .6|X6A3020`
.split('\n').forEach(z=>{const[id,n,s,u,p,v,bl]=z.split('|');LM[id]={id:'l:'+id,n,s,u,bl,pt:p.split(';').map(x=>{const i=x.lastIndexOf(' ');return[x.slice(0,i),+x.slice(i+1)]}),v:v.split(' ').map(Number)}});
// Andere Bewegung: Name, Verbrauch (MET, Richtwerte aus dem Compendium of Physical Activities)
const BEW=[['Spazieren',3],['Zügig gehen',4.3],['Wandern',5.5],['Radfahren',6],['Schwimmen',5.8],['Laufen',8],['Gartenarbeit',3.8],['Hausputz',3.3],['Tanzen',4.8],['Yoga oder Pilates',2.8],['Gymnastikkurs',4],['Wassergymnastik',4.5],['Fußball',7],['Tennis oder Badminton',6.5],['Volleyball',4],['Skifahren',5.3],['Langlaufen',7],['Eislaufen',5.5],['Schneeschaufeln',5.3],['Klettern oder Bouldern',5.8],['Krafttraining',4],['Rudern',5.8],['Mit Kindern spielen',4],['Kegeln oder Bowling',3]];
if(typeof module!=='undefined')module.exports={LM,BEW};
