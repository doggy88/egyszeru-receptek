# Ellenőrizendő képek – 2026. december 26.

A 256 képből 204 képtípusú választ adott. A 404-es és HTML-válaszoknál a főoldal helyettesítő ábrát használ. A többi hiba átmeneti is lehet. Az eredeti címek a `data/recipes.js` fájlban maradtak.

Képcsere után töröld az adott recept `imageUnavailable` mezőjét. Ellenőrzés a projekt gyökeréből Python 3 és curl használatával:

```sh
python3 tools/check_links.py --online > links.csv
```

| Recept | Válasz | Helyettesítő előre beállítva |
|---|---|---|
| Burgundi Marharagu | HTML kép helyett | igen |
| Carbonara spagetti | 404 | igen |
| Cézár Salis csirke | 404 | igen |
| Csirkés Korma | HTML kép helyett | igen |
| Csirkés rétes | HTML kép helyett | igen |
| Darálthússal töltött paprika | 403 | nem |
| Disznópörkölt | 404 | igen |
| Enchilladas | 404 | igen |
| Fokhagymás Parmezános tészta | 404 | igen |
| Fokhagymás sertés csíkok csípősen zöldségekkel | HTML kép helyett | igen |
| Illatos omlós csirkemell | 404 | igen |
| KFC csirke | 404 | igen |
| Lepcsánka | 404 | igen |
| Marha steak | 404 | igen |
| Mézes-Mustáros csirke | HTML kép helyett | igen |
| Parasztreggeli | HTML kép helyett | igen |
| Piri-Piri sült csirke | HTML kép helyett | igen |
| Pulled Pork | 404 | igen |
| Quesadilla | 404 | igen |
| Rakott krumpli | HTML kép helyett | igen |
| Sonkás-hagymás-tojásos rakott tészta | 404 | igen |
| Sült oldalas | 404 | igen |
| Szilvásgombóc | 404 | igen |
| Teriyaki csirke | HTML kép helyett | igen |
| Vega Lasagne | 202 | nem |
| Grízgombócleves | 404 | igen |
| Gulyásleves | 404 | igen |
| Halászlé | 404 | igen |
| Jókai bableves | 403 | nem |
| Áfonyás grilled cheese szendvics | HTML kép helyett | igen |
| Babkrémes-sonkás-sajtos gofri | HTML kép helyett | igen |
| Babos-kolbászos pirítós | HTML kép helyett | igen |
| Csirkés szendvics | 404 | igen |
| Gombás melegszendvicskrém | HTML kép helyett | igen |
| Muffuletta | 403 | nem |
| Pesztós-Pulykás grillszendvics | HTML kép helyett | igen |
| Tonhal-Fasírt | 503 | nem |
| Csoki torta | 404 | igen |
| Csokis vaniliás csigák | 404 | igen |
| Gyümölcs torta | HTML kép helyett | igen |
| Kókusz golyó | 404 | igen |
| Krémes | 404 | igen |
| Kürtös kalács | HTML kép helyett | igen |
| Napraforgó sütemény | 404 | igen |
| Palacsinta | 404 | igen |
| Paplan sütemény | 404 | igen |
| Pogácsa | 404 | igen |
| Túrós-Sajtos | 404 | igen |
| Rick és Morty szecsuáni szósz | 404 | igen |
| Hagymás rántotta | 503 | nem |
| Sajtos Omlett | 404 | igen |
| Tükörtojás | HTML kép helyett | igen |
