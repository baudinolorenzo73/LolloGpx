# LolloGpx

Versione: **4.0.0-alpha.28**

by Lollo ®2026

PWA pubblicabile costruita dalla alpha.18 e dalle specifiche MD delle prove alpha.

## Novità 4.0.0-alpha.40

- APK: all’avvio (con rete) controlla le Releases di GitHub e propone di scaricare la versione nuova. Nel menu: **Controlla aggiornamenti app**. L’installazione va sempre confermata a mano.

## Novità 4.0.0-alpha.39

- Carta dal telefono: punti utili (acqua, rifugi, cime, parcheggi) e **Trova nella carta** (nomi e punti più vicini).

## Novità 4.0.0-alpha.38

- Modifica traccia → **📋 Scheda di rilievo**: dati del percorso, tempi stimati, punti notevoli con foto; crea uno ZIP (scheda, GPX, foto) da consegnare all'ente. La scheda non entra nel backup.

## Novità 4.0.0-alpha.37

- Carta dal telefono: percorsi escursionistici RPE con il numero del sentiero (dallo zoom 14).

## Novità 4.0.0-alpha.36

- Carta dal telefono: mostra la **fonte** dei dati sulla mappa e nell'elenco.

## Novità 4.0.0-alpha.35

- Configura mappa → **Carta dal telefono**: carica un file `.lollocarta` (carta dettagliata), funziona senza rete. La carta non è inclusa nell'app e non entra nel backup.

## Novità 4.0.0-alpha.34

- **Normalizza** corretto (sulle tracce fitte cancellava quasi tutti i punti).
- **Semplifica** con forza a scelta (predefinita 2 m), che rispetta anche la quota.
- **Gomma**: cerchio visibile; cancella anche la linea tra due punti lontani.

## Novità 4.0.0-alpha.33

- **🚩 Parti da qui**: toccando un anello, il punto toccato diventa partenza e arrivo (si annulla con Annulla).

## Novità 4.0.0-alpha.32

- Modifica traccia → **Correggi le quote dal terreno** (modello Copernicus via Open-Meteo, passo circa 90 m). Si annulla con Annulla.

## Novità 4.0.0-alpha.31

- Nuova carta **Piemonte 1:10.000 in bianco e nero** (BDTRE 2026), scaricabile per l’uso senza rete.

## Novità 4.0.0-alpha.30

- Distanza e dislivello ignorano il rumore del GPS (spostamenti sotto 4 m, quota sotto 5 m); con gli orari c’è il **tempo in movimento**.
- **Segui la traccia**: avviso con suono e vibrazione se esci dal percorso (30–200 m). A schermo spento non è garantito.
- **Meteo** a 4 giorni (Open-Meteo, CC BY 4.0) sul punto più alto della traccia. Vengono inviate solo le coordinate arrotondate di quel punto.
- **Mappe senza rete**: zone scaricabili dalla carta 1:25.000 del Piemonte (Geoportale, CC BY 2.5 IT) e dalla CTR della Valle d’Aosta (SCT). Solo servizi pubblici regionali.

## Novità 4.0.0-alpha.29

- In basso: REC, Libreria e **Menu**. Il Menu è un elenco: Configura mappa, Le mie tracce, Cerca sentieri, Modifica traccia, Configurazione, Altro.
- **Configurazione**: registrazione, velocità di cammino, backup, app; le voci avanzate sono chiuse.
- **Percorsi pianificati (linee tratteggiate)**: se un file GPX ha anche la traccia registrata restano nascosti (interruttore in Configura mappa). Nessun dato viene cancellato.

## alpha.28: un solo progetto per PWA e APK

- Lo stesso ZIP pubblica il sito e compila l'app Android (APK nelle Releases del repository). Istruzioni in [LEGGIMI.txt](LEGGIMI.txt).
- Le pagine stanno solo nella radice: `app/build.gradle` le copia nell'APK e aggiunge `android.js`, l'unica parte specifica di Android.
- L'APK registra il GPS con un servizio in primo piano, anche a schermo spento (Android 10 o superiore).

## alpha.27: registrazione meno ingombrante

- Il riquadro di registrazione è alto circa la metà: distanza, velocità, quota e GPS su una riga, quattro tasti bassi sotto. Il tempo si legge sul pulsante **REC**.
- **Bussola:** un tocco mette in alto la tua direzione (GPS in movimento, sensore del telefono da fermo), un altro tocco o un trascinamento tornano a nord. Con la mappa ruotata non si disegna né si tocca la traccia.
- **Limite:** con lo schermo spento o con un’altra app davanti, Android sospende le app web e la registrazione può avere buchi.

## alpha.26: sentieri della Valle d’Aosta

- In **Strumenti → Online** si cercano 1.100 itinerari del catasto regionale, per nome, località, segnavia o **Qui in mappa**. Funziona anche senza rete.
- **Anteprima** mostra il sentiero; **Importa** lo mette in Libreria (una sola volta).
- I sentieri non hanno quote, quindi D+ e D- restano a zero.
- Dati del 17 novembre 2026, ripresi da LolloGpx 2.5.0. Fonte: Struttura Forestazione e Sentieristica della Regione Autonoma Valle d’Aosta, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it). La fonte resta anche nei GPX esportati.

## alpha.25: PWA più sicura

- Se esce una versione nuova mentre l’app è aperta compare **⬆ Aggiorna alla …**. Durante una registrazione chiede prima di salvarla.
- **Pulisci cache app** riscarica i file invece di cancellarli: senza rete non tocca niente.
- Icona tonda di Android: la “L” non viene più tagliata.

## alpha.24: tracce visibili e più veloce

- Tracce più spesse, con bordo bianco (nero quella selezionata) e colori più vivaci. I colori salvati non cambiano.
- Toccando una traccia con lo strumento **Mano** si apre una scheda con Scheda, Modifica e GPX. Sul telefono succede anche toccandola in Libreria.
- Ricerca, ridisegno della mappa e Annulla più leggeri con tante tracce.
- Molti sentieri KML/GeoJSON importati insieme valgono un solo passo di Annulla.

## alpha.23: dati più al sicuro

- L’app chiede al telefono di non cancellare i dati quando lo spazio scarseggia. L’esito si vede nella scheda **PWA**.
- Se il salvataggio della libreria fallisce compare un avviso.
- Una modifica isolata viene scritta subito, e quando l’app va in secondo piano si scrive anche ciò che è in attesa.
- Dopo lo Stop, la bozza della registrazione si cancella solo quando la traccia è salvata.

## alpha.22: telefono compatto

- Sugli schermi piccoli pulsanti, barra strumenti e riquadri sono più piccoli e non si sovrappongono.
- I tasti Mappa, Pro e Gemelle in alto a destra non ci sono più: si aprono da **Strumenti**, schede Mappe, Pro e Gemelle.
- Sul telefono le schede del pannello vanno a capo e si vedono tutte.
- Stessi colori e stesse funzioni.

## Correzioni alpha.21

- **A-B:** un tocco sulla linea sceglie un solo punto.
- **Lucchetto:** la traccia bloccata non si può più tagliare, invertire, chiudere ad anello, ridisegnare o spostare.
- **Privacy:** il taglio vale anche per l’export della registrazione. Nel CSV la partenza risulta `nascosta`.
- **Attività automatica:** riconosce solo parole intere. Le attività già salvate non cambiano: si correggono con **Dati**.
- **Contatore Libreria** senza le tracce in Deleted. **Nomi file** con accenti e altri alfabeti.
- **Offline:** Leaflet 1.9.4 e JSZip 3.10.1 sono dentro l’app (cartella `vendor/`). Le mappe restano online.
- **Cache:** vengono cancellate solo quelle di LolloGpx, non quelle delle altre app dello stesso sito.
- **Libreria:** se IndexedDB non si legge all’avvio, non viene sovrascritta e compare un avviso.
- **Backup:** data e ora nel nome, include WMS personalizzato e impostazioni di registrazione. Il ripristino si può annullare; unendo restano anche le raccolte.
- **Registrazione:** Stop non resta più bloccato con soli punti isolati; il recupero usa la bozza più recente.

La grafica non cambia. Non ancora fatto: velocità con librerie grandi (migliorata in alpha.24).

## Novità alpha.20c: scelta tracce e azioni in blocco

- **Libreria:** spunta singole tracce oppure usa **Spunta filtrate**, **Spunta tutte**, **Inverti filtrate**, **Nessuna spunta**. Poi scegli azione e ambito: **tracce spuntate**, **tracce nei filtri** o **tutte le tracce in libreria**.
- Azioni Libreria: mostra/nascondi, preferite, blocca/sblocca, Deleted, ripristina, duplica, ZIP GPX, aggiungi/togli collezione.
- **Gemelle:** ogni coppia ha **Scegli**. Puoi scegliere visibili, solo 100%, tutte o nessuna, poi applicare l’azione alle **selezionate** o a **tutte** sopra una somiglianza minima scelta da te.
- Azioni Gemelle in blocco: Seconda in Deleted, Conserva varianti, Unisci in copia, Mostra sulla mappa. Per Deleted tengo sempre una traccia per gruppo collegato e salto le bloccate.
- Conferma con conteggi prima delle azioni importanti e cronologia Annulla alleggerita per librerie grandi.

## Correzione alpha.20b: Gemelle con librerie grandi

- Corregge il blocco pagina in **Gemelle** con centinaia di tracce: prima ogni coppia ricalcolava statistiche e forma di entrambe le tracce.
- Ora statistiche e forma vengono preparate una sola volta per traccia, le coppie impossibili vengono scartate prima del confronto forma e l’analisi procede a blocchi con avanzamento e annullamento.
- Risultati mostrati 50 alla volta. **Seconda in Deleted** non rifà più tutta l’analisi.
- Cache statistiche durante ogni render e rendering differito delle card fuori schermo in Libreria/Gemelle.

## Novità alpha.20: registrazione GPX

- Pulsante **REC** sempre visibile e scheda **Registra**.
- Avvio, pausa, ripresa, Stop e salva, scarta e segna punto/waypoint durante la registrazione.
- Linea rossa in tempo reale, posizione GPS con cerchio di precisione, segui mappa disattivabile spostando la mappa.
- Tempo, distanza, velocità, quota, D+/D−, precisione GPS, punti salvati e punti filtrati.
- Profili punti Escursione 5 m, Preciso 2 m e Risparmio 10 m; limite precisione GPS ±25/50/100 m o nessun limite.
- Filtro punti troppo vicini, GPS impreciso, salti impossibili e ripresa dopo sospensione: pausa o salto lungo creano un nuovo segmento GPX, senza linea inventata.
- Bozza automatica in localStorage e IndexedDB: se l’app si chiude, al ritorno propone Riprendi, Salva in libreria o Scarta.
- Salvataggio diretto in libreria con attività, nome, tempi, quote, waypoint e GPX originale completo; export GPX completo immediato o automatico allo Stop.
- Schermo acceso opzionale con Wake Lock quando supportato. Limite PWA: se Android sospende l’app a schermo bloccato o in background, il GPS può fermarsi; al ritorno la registrazione riparte con un nuovo pezzo.

## Correzione alpha.19b

- Corregge lo ZIP alpha.19 precedente: reinserisce il pannello HTML **Sorgenti regionali verificate** e **Sentieri importabili** in Mappe.
- Nessuna funzione rimossa rispetto alla alpha.19 progettata.

## Novità alpha.19

- Sorgenti regionali verificate con stato reale: attiva, ufficiale esterna, importabile, catalogo da collegare.
- Valle d’Aosta Ortofoto 2024 WMS attiva come base o livello Sopra, layer Ortofoto_2024.
- Sentieri Valle d’Aosta: collegamento geoSentieri ufficiale ed import GPX/GeoJSON/KML.
- RPE Piemonte: pagina ufficiale validati/non validati, ricerca e import relazioni RPE da OpenStreetMap via Overpass, import per ID/link relazione.
- Piemonte BDTRE e Ortofoto AGEA catalogati onestamente; WMS personalizzato salvato per usare endpoint e layer copiati dal Geoportale.
- Import file sentieri GeoJSON e KML oltre a GPX/ZIP.

## Novità alpha.18

- Due dita con gomma, matita, lazo e assistita: secondo dito annulla il tratto in corso e passa a spostamento/pinch zoom mappa; sollevando un dito lo strumento non riparte.
- Collezioni manuali, raccolte dinamiche da filtri salvati, filtri completi attività/anno/km/D+ e mappa che segue i filtri.
- Export ZIP in cartelle per vallata/collezione/anno/attività, GPX multitrack, CSV libreria e privacy export con raggio partenza/arrivo e zone privacy.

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
- Con gomma, matita e lazo: iniziare con un dito, aggiungere il secondo e verificare annullamento tratto + pinch zoom.
- Creare una collezione, salvare una raccolta da filtri ed esportare ZIP in cartelle.

- In Mappe: usare VdA Ortofoto 2024 come base/sopra, cercare RPE vicino al centro mappa e importare una relazione, aprire geoSentieri VdA.
