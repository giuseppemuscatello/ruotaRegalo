# Design Doc: Ruota Regalo (`ruotaRegalo`)

## Intent e Obiettivo
Webapp statica divertente e festiva da hostare gratuitamente su GitHub Pages (`https://github.com/giuseppemuscatello/ruotaRegalo.git`). L'utente inserisce il proprio nome e, se è **Sara** o **Simona**, accede a una ruota/carosello fotografico sfogliabile e "truccato" per svelare il regalo finale, accompagnato da un presentatore paffuto in stile cartoon ispirato alla foto fornita.

## Approcci Considerati
1. **HTML, CSS e JavaScript puro + asset locali + GitHub Pages (Scelto)**: zero dipendenze, nessun build step, hosting gratuito immediato su GitHub Pages, tutte le immagini salvate nel repository per evitare link rotti o problemi CORS.
2. **React / Vite + Vercel o Netlify**: scartato perché introduce `node_modules` e complessità di build non necessaria per una single-page app autonoma.

## Architettura e Funzionalità

### 1. Schermata Iniziale (Inserimento Nome)
- Campo di testo semplice per il nome + pulsante di conferma (supporta invio da tastiera).
- Normalizzazione: `trim()` e confronto case-insensitive.
- **Nome diverso da Sara / Simona**: mostra il messaggio esatto:
  > *"La fortuna è cieca ma a te non ti vede proprio, non ci sono regali per te. Ritenta."*
  con possibilità di inserire un altro nome.
- **Sara**: mostra la ruota con titolo `"Vinci un biglietto per..."`, popolata con foto di cantanti italiani e internazionali (tra cui **Gazzelle**, Ultimo, Cesare Cremonini, Marco Mengoni, Pinguini Tattici Nucleari, Coldplay, Ed Sheeran, Dua Lipa, Taylor Swift, ecc.). Premio finale fisso: **Gazzelle**.
- **Simona**: mostra la ruota con titolo `"Vinci ..."`, popolata con foto di regali e attività (borse di marca, trucchi/make-up, viaggi, spa, gioielli, scarpe, cena, **soldi**). Premio finale fisso: **Soldi**.

### 2. Ruota / Carosello Fotografico Sfogliabile e Truccato
- Layout ad anello continuo (carosello orizzontale/circolare fluido con indicatore centrale fisso) così che ogni foto sia ben leggibile sia su desktop che su mobile.
- **Sfogliamento manuale**: trascinando lentamente (mouse/touch) o usando i controlli, l'utente può sfogliare liberamente tutte le foto dei premi.
- **Lancio effettivo**:
  - Tramite il pulsante **"Gira la ruota!"**, oppure
  - Trascinando/lanciando la ruota **velocemente** (superando una soglia di velocità al rilascio).
- **Esito truccato**: l'animazione esegue più giri completi con decelerazione fluida (`ease-out`) e calcola l'offset esatto per fermarsi sempre sull'elemento bersaglio (**Gazzelle** per Sara, **Soldi** per Simona), attivando poi coriandoli e banner di vittoria.

### 3. Presentatore Paffuto Cartoon
- Personaggio paffuto illustrato in stile cartoon/caricatura basato sulla foto allegata, salvato in `assets/host/` in più espressioni/pose (es. benvenuto, indica la ruota, esultanza, espressione ironica per "Ritenta").
- Si sposta animandosi in modo fluido e simpatico ai lati/angoli della pagina senza mai coprire gli elementi interattivi (responsive su mobile).
- Fumetto dinamico che guida l'utente in ogni fase (inserimento nome, invito a sfogliare o lanciare forte, commento ironico se sbaglia nome, festa finale alla vincita).

## Struttura del Progetto
- `index.html` — struttura semantica della pagina
- `styles.css` — stile festivo/game-show, animazioni del presentatore e del carosello, responsive mobile/desktop
- `app.js` — logica nomi, fisica/trascinamento del carosello, lancio truccato, stati del presentatore e coriandoli
- `assets/host/` — illustrazioni cartoon del presentatore
- `assets/sara/` — foto cantanti
- `assets/simona/` — foto regali e soldi
- `.github/workflows/deploy.yml` (opzionale) — deploy automatico su GitHub Pages

## Non-Goals / Vincoli
- Nessun backend o salvataggio dati remoto.
- Nessuna casualità sull'esito finale (sempre Gazzelle per Sara, sempre Soldi per Simona).
