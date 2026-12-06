# LolloGpx

Libreria GPX: catasto sentieri CAI, rete RPE Piemonte, difficoltà T/E/EE/EEA, mappe offline by Lollo ®2026

Versione: **2.9.1**.

La mappa iniziale apre il GPX quando tocchi la sua linea. Su PC, dalla libreria la scheda GPX si apre a destra; il comando ⛶ la porta a tutto schermo e la riporta a destra. Sul telefono si apre a tutto schermo.

Nel dettaglio ✏ propone un nome «luogo di partenza – meta principale». Usa solo luoghi/mete già presenti nella scheda GPX; se una parte non è chiara, la scrivi tu. Prima di applicare il nuovo nome compare una conferma. Il nome è usato nell’esportazione GPX. Nell’APK Android, dopo «Scansiona cartelle/disco», il cestino 🗑 sposta il GPX **originale** in Download/LolloGpx/Deleted e la scheda nella sezione Deleted. «↩ Undo elimina» ripristina l’ultimo; Deleted ripristina ogni GPX nella cartella originale. Anche selezione multipla e copie identiche usano lo spostamento fisico. Se manca l’accesso al file (import da browser, ZIP, Dropbox, Drive o selettore di file), l’app non elimina la scheda: usa la scansione Android per collegare un originale univoco. I GPX presenti solo nel cloud non sono spostati fisicamente. Il backup JSON comprende Deleted e la sincronizzazione Drive non reimporta i GPX contrassegnati come Deleted.


La mappa è in primo piano: apri «☰ Mappa» per scegliere base, livello, trasparenza, colori, sentieri CAI e inquadratura. In basso a destra restano le coordinate se attivate. I comandi di zoom e la bussola sono sempre disponibili. Nella scheda GPX la mappa usa il 70% dell'altezza dello schermo sul telefono e il 76% su PC. Su PC la scheda occupa tutto lo schermo; il profilo e le informazioni restano raggiungibili scorrendo. La freccia in alto torna alla libreria.

Nella scheda GPX si vedono inizialmente solo le tracce TRK. Se nel file è presente anche un percorso RTE, attiva «Mostra percorsi RTE (linea tratteggiata)» sotto la mappa. Lo stesso interruttore è in «☰ Mappa» nella mappa generale. La scelta viene ricordata sul dispositivo. I GPX che contengono solo RTE restano visibili. La visualizzazione non modifica i dati: esportazione e backup conservano entrambi gli elementi.

In Config puoi attivare le coordinate del centro della mappa (latitudine e longitudine). Quando selezioni un livello sovrapposto compare un cursore da 0% a 100% per regolarne la visibilità. La regolazione è ricordata separatamente per ciascun livello e funziona su entrambe le mappe.

## Archivio GPX su Google Drive

L'app crea **Il mio Drive / LolloGpx** al primo collegamento. In Libreria usa **Salva tutti i GPX su Drive** e **Carica da Drive**; in Config usa **Collega Google Drive** e **Apri cartella**. La mappa ha una scorciatoia ☁ per la configurazione. Ogni GPX è collegato alla sua scheda tramite ID: il salvataggio successivo aggiorna il file; il caricamento all'avvio importa nuove tracce e modifiche remote. Se lo stesso GPX cambia localmente e su Drive, nessuna versione viene sovrascritta; l'app segnala il conflitto.

Configurazione web, una volta sola (nessuna chiave privata nello ZIP):

1. Apri [Google Cloud Console](https://console.cloud.google.com/), crea/seleziona un progetto e abilita **Google Drive API**.
2. In **Google Auth Platform** configura il consenso OAuth. Se il progetto è in modalità Test, aggiungi il tuo indirizzo Google tra gli utenti di test. Richiedi solo lo scope `https://www.googleapis.com/auth/drive.file`.
3. Crea **Client OAuth → Applicazione web**. In **Origini JavaScript autorizzate** inserisci `https://baudinolorenzo73.github.io` (solo origine, senza `/gestore-gpx/`). Se usi un altro sito, aggiungi la sua origine mostrata nell'app. Il Client ID è pubblico; il client secret non serve.
4. Pubblica il sito, apri **Config → Archivio GPX su Google Drive**, incolla il Client ID e premi **Collega Google Drive**. Concedi il permesso e premi **Salva tutti i GPX su Drive**.

La PWA usa un token temporaneo nella sessione del browser. Al nuovo avvio carica Drive automaticamente se il token è ancora valido; altrimenti premi **Collega Google Drive**: Google richiede un gesto dell'utente per rinnovare il token. Nell'APK il consenso nativo Android permette il controllo automatico all'avvio, dopo la registrazione OAuth del pacchetto e della firma (vedi `LEGGIMI.txt` nello ZIP Android). Il permesso `drive.file` vede soltanto i file creati/autorizzati da LolloGpx, non tutti i file personali già presenti nel Drive. Il trasferimento riguarda i GPX, non le foto e le note fuori dal GPX: per conservarle usa **Esporta backup**.

La mappa dei percorsi si apre all'avvio, anche con una libreria vuota. Freccia indietro per accedere alla libreria. Il pulsante «☰ Mappa» contiene base, livello e altre opzioni; gli avvisi sono sul bordo inferiore dello schermo.

Groq usa `openai/gpt-oss-120b`. Le vecchie configurazioni con modelli ritirati vengono aggiornate automaticamente; se un modello non è disponibile per la chiave usata, LolloGpx sceglie un modello Groq compatibile fra quelli accessibili.
Gemini usa `gemini-3.8-flash`: in caso di sovraccarico temporaneo riprova e passa automaticamente a un modello Flash-Lite disponibile.

Per creare una raccolta, combina i filtri della libreria e tocca **Salva filtri**. Apri la raccolta dal menu **Raccolte salvate**. La mappa segue i filtri selezionati e il backup JSON include le raccolte.

Correzioni: segmenti GPX separati, validazione ZIP/CRC, controllo URL e foto importate.
Nota: l’esportazione GPX ricrea tracce e waypoint; le estensioni proprietarie (es. navigazione OsmAnd, frequenza cardiaca) non sono conservate. I segmenti separati sono esportati come tracce separate.

In Modifica: Controlla registrazione e quote, Normalizza traccia, Comprimi traccia, Correggi altitudine e Controlla / aggiorna quote online. Le modifiche interessano la traccia selezionata e si possono annullare con Annulla. Il confronto online campiona fino a 100 punti e usa il modello del terreno Open-Meteo (90 m).
Tocca la freccia della mappa e scegli Nord magnetico automatico. Il calcolo offline usa geomagnetism 0.2.0 (Apache-2.0) con modelli WMM, coordinate del primo punto GPX, livello del mare e data odierna modificabile. Le date fuori validità del modello sono segnalate. Nella mappa generale usa la traccia selezionata, oppure la prima visualizzata. Il riferimento cartografico non usa il sensore del telefono.

In Libreria seleziona una zona geografica, anche senza compilare il campo Luogo. In Cerca in rete cerca gli itinerari regionali della Valle d’Aosta o apri Mappa dei sentieri per consultare anche la rete regionale e i sentieri CAI. Vedi [fonti geografiche](DATI.md).

In Cerca in rete, Sentieri del Piemonte consulta i percorsi RPE per valle, codice o descrizione. Puoi aprirli in anteprima, importarli come GPX o consultare la mappa RPE e CAI.
