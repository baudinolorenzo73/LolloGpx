# LolloGpx

Versione: **4.0.0-alpha.17**

by Lollo ®2026

PWA pubblicabile costruita dalla alpha.16 e dalle specifiche MD delle prove alpha.

## Novità alpha.17

- Dati sicuri: libreria in IndexedDB, migrazione dal salvataggio locale, backup e restore JSON completo con Deleted.
- Import GPX conservativo: file originale, TRK e RTE separati, waypoint, tempi, estensioni e metadata.
- Export a scelta: pulito, completo ricostruito oppure originale se la traccia non è modificata.
- Libreria: Deleted con ripristino, preferite, lucchetto, colore, ordinamento e filtri.
- Livelli mappa a quattro piani: base, rilievo, sopra, traccia sempre sopra; occhi, opacità separate, preset composizione, Moltiplica, intensità e avviso doppia ombreggiatura.
- Lazo libero ad anello, con tratti attraversati inclusi, elimina, semplifica solo lazo, estrai copia, inverti e sposta gruppo.
- Editor: gomma regolabile, barra del vuoto, assistita segui disegno distinta da percorso breve, ridisegna A-B, unione pezzi orientata, unisci due tracce in copia, dividi in A, cursori A-B, marcatori km, cronologia cliccabile e originale recuperabile.
- Quote nuovi pezzi interpolate dagli ancoraggi, niente quota zero automatica quando manca il dato.
- Pro a sotto-schede: Diagnostica con punteggio e riparazioni in anteprima, Waypoint POI, Segmenti reinseribili, Tappe Tempi Naismith/Munter/Tobler, Scheda CAI Sicurezza ricaricata, Misura Coordinate e Statistiche.
- Gemelle con confronto forma e azioni manuali: mostra entrambe, conserva varianti, unisci in copia, seconda in Deleted. Mai cancellazione automatica.
- Menu principale pulito come alpha.16: Mappa, Pro, Gemelle. PWA e Scarica ZIP restano nel pannello PWA.

Sito: https://baudinolorenzo73.github.io/LolloGpx/

## Pubblicazione

Pubblicare questo ZIP con Pubblica sul repository `baudinolorenzo73/LolloGpx`, controllando l’anteprima prima di confermare.

## Test consigliati

- Importare GPX Wikiloc Originale con waypoint e controllare export completo/originale.
- Importare GPX con RTE e TRK insieme.
- Cancellare con gomma e provare Libero, Assistita, Diretto, Lascia aperto.
- Disegnare lazo libero su un groviglio e semplificare solo il lazo.
- Mandare una traccia in Deleted e ripristinarla.
- Fare backup JSON, chiudere e riaprire PWA installata.
