# Ruota Regalo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Costruire e pubblicare una webapp statica ("Ruota Regalo") hostabile gratuitamente su GitHub Pages (`https://github.com/giuseppemuscatello/ruotaRegalo.git`) con inserimento nome, ruota fotografica sfogliabile e truccata per Sara (Gazzelle) e Simona (Soldi), e un presentatore paffuto cartoon ispirato alla foto allegata.

**Architecture:** Applicazione web statica in HTML, CSS e JavaScript puro (ES modules, zero dipendenze esterne o build step). La logica pura (`logic.js`) è separata dal DOM (`app.js`) così da essere testabile con `node --test`. Tutte le immagini (pose del presentatore, cantanti, regali) sono salvate localmente in `assets/`.

**Tech Stack:** HTML5, CSS3, Vanilla ES Modules, Node.js `node:test` (solo per i test unitari), GitHub Pages.

**Spec:** [docs/superpowers/specs/2026-12-16-ruota-regalo-design.md](file:///Users/giuseppe/Documents/ProgettiAgentici/RuotaDiNatale/docs/superpowers/specs/2026-12-16-ruota-regalo-design.md)

## Global Constraints
- Nome accettato (case-insensitive, con `trim()`): `"sara"` → titolo `"Vinci un biglietto per..."`, premio fisso `gazzelle`.
- Nome accettato (case-insensitive, con `trim()`): `"simona"` → titolo `"Vinci ..."`, premio fisso `soldi`.
- Qualsiasi altro nome → testo esatto: `"La fortuna è cieca ma a te non ti vede proprio, non ci sono regali per te. Ritenta."`
- La ruota deve permettere sia lo sfogliamento manuale lento (drag/frecce) sia il lancio tramite pulsante o trascinamento veloce.
- Tutte le risorse devono essere locali nel repository (nessun hotlink esterno fragile).
- Il presentatore paffuto cartoon deve muoversi in pagina in modo simpatico senza coprire input, ruota o pulsanti su desktop e mobile.

## Review Focus
- Nomi con spazi prima/dopo o maiuscole/minuscole diverse (es. `"  sArA "`, `"SIMONA"`) devono essere riconosciuti correttamente.
- Input vuoto o solo spazi deve mostrare il messaggio di rifiuto senza errori.
- Un trascinamento lento sulla ruota deve solo sfogliare i premi senza far partire il lancio automatico; solo un lancio veloce sopra soglia o il pulsante devono avviare lo spin truccato.
- Il calcolo dell'offset finale dello spin truccato deve atterrare sempre esattamente al centro dell'elemento bersaglio (`gazzelle` o `soldi`) da qualsiasi posizione di partenza e verso di trascinamento.
- Su schermi mobile stretti (es. 375px), il presentatore e il fumetto non devono sovrapporsi al pulsante "Gira la ruota!" o all'area della ruota.

---

### Task 1: Setup repository Git e generazione pose cartoon del presentatore

**Files:**
- Create: `assets/host/welcome.png`
- Create: `assets/host/point.png`
- Create: `assets/host/celebrate.png`
- Create: `assets/host/shrug.png`
- Create: `.gitignore`

**Interfaces:**
- Produces: 4 immagini PNG in `assets/host/` usate da `app.js`.

- [ ] **Step 1: Inizializzare git e configurare il remote**

Run:
```bash
git init -b main
git remote add origin https://github.com/giuseppemuscatello/ruotaRegalo.git
```
Expected: repository inizializzato su `main` con remote `origin`.

- [ ] **Step 2: Creare `.gitignore`**

Escludere `.DS_Store` e file temporanei di sistema.

- [ ] **Step 3: Generare le 4 pose cartoon del presentatore paffuto**

Usare il subagent `image-generator` partendo dalla foto caricata (`/Users/giuseppe/.gemini/antigravity/brain/b73860df-af0e-4274-8653-14e94602ca96/.user_uploaded/media_1797456869563_e7e5c609.jpg`) per generare 4 illustrazioni cartoon/caricatura coerenti su sfondo bianco/pulito:
1. `assets/host/welcome.png` (sorridente, saluta)
2. `assets/host/point.png` (indica entusiasta verso la ruota)
3. `assets/host/celebrate.png` (esulta felice)
4. `assets/host/shrug.png` (espressione ironica/spallucce)

- [ ] **Step 4: Verificare i file immagine e fare commit**

Run: `ls -lh assets/host/`
Expected: 4 file `.png` non vuoti.
Run:
```bash
git add .gitignore docs/ assets/host/
git commit -m "chore: init repo, spec, plan and cartoon host assets"
```

---

### Task 2: Asset fotografici per Sara e Simona e configurazione `data.js`

**Files:**
- Create: `assets/sara/*.jpg` (o `.png`) — Gazzelle + cantanti italiani e internazionali (es. Ultimo, Cesare Cremonini, Marco Mengoni, Pinguini Tattici Nucleari, Coldplay, Ed Sheeran, Dua Lipa, Taylor Swift)
- Create: `assets/simona/*.jpg` (o `.png`) — Soldi + borse di marca, trucchi/make-up, viaggio/aereo, spa, gioielli, scarpe, cena
- Create: `data.js`

**Interfaces:**
- Produces: `export const WHEELS = { sara: { title, targetId, items }, simona: { title, targetId, items } }` e `export const REJECTION_MESSAGE` e `export const HOST_LINES`.

- [ ] **Step 1: Scaricare/generare le immagini per `assets/sara/` e `assets/simona/`**

Procurare immagini pulite e riconoscibili per ogni voce (con particolare attenzione a `gazzelle` per Sara e `soldi` per Simona), verificando che ogni file sia un'immagine valida (`file assets/sara/* assets/simona/*`).

- [ ] **Step 2: Creare `data.js`**

Definire `REJECTION_MESSAGE`, `HOST_LINES` (messaggi per ogni fase: `welcome`, `saraReady`, `simonaReady`, `spinning`, `wonSara`, `wonSimona`, `rejected`) e `WHEELS` con `id`, `label`, `image` per ogni premio di Sara e Simona.

- [ ] **Step 3: Verificare sintassi di `data.js` e committare**

Run: `node --check data.js`
Expected: exit code 0.
```bash
git add assets/sara/ assets/simona/ data.js
git commit -m "feat: add prize images and wheel configuration"
```

---

### Task 3: Logica pura (`logic.js`) e test unitari (`tests/logic.test.mjs`)

**Files:**
- Create: `logic.js`
- Create: `tests/logic.test.mjs`

**Interfaces:**
- Consumes: `REJECTION_MESSAGE` (o passato come costante/import da `data.js`).
- Produces:
  - `export function resolveParticipant(rawName)` -> `{ status: 'sara' | 'simona' | 'rejected', normalizedName: string, title?: string, targetId?: string, message?: string }`
  - `export function shouldTriggerSpin(velocityPxPerSec, thresholdPxPerSec = 450)` -> `boolean`
  - `export function computeRiggedSpinTarget({ currentOffset, itemCount, itemWidth, targetIndex, extraSpins = 5, direction = -1 })` -> `number` (offset finale in px tale che `( -finalOffset / itemWidth ) mod itemCount === targetIndex`)

- [ ] **Step 1: Scrivere i test fallenti in `tests/logic.test.mjs`**

Coprire:
- `resolveParticipant('Sara')`, `'  sArA  '`, `'SIMONA'`
- `resolveParticipant('Marco')`, `''`, `'   '` -> messaggio esatto di rifiuto
- `shouldTriggerSpin(120)` -> `false`; `shouldTriggerSpin(-600)` -> `true`; `shouldTriggerSpin(450)` -> `true`
- `computeRiggedSpinTarget` con vari `currentOffset`, `targetIndex`, `direction = -1` e `direction = 1`, verificando che il modulo dell'indice centrato corrisponda sempre a `targetIndex` e che la distanza percorsa sia almeno `extraSpins * itemCount * itemWidth`.

- [ ] **Step 2: Eseguire i test per verificare che falliscano**

Run: `node --test tests/logic.test.mjs`
Expected: FAIL (modulo `logic.js` mancante).

- [ ] **Step 3: Implementare `logic.js`**

Implementare `resolveParticipant`, `shouldTriggerSpin` e `computeRiggedSpinTarget` come funzioni pure senza dipendenze dal DOM.

- [ ] **Step 4: Eseguire i test per verificare che passino**

Run: `node --test tests/logic.test.mjs`
Expected: PASS (tutti i test verdi).

- [ ] **Step 5: Commit**

```bash
git add logic.js tests/logic.test.mjs
git commit -m "feat: add pure participant and rigged wheel spin logic with tests"
```

---

### Task 4: Interfaccia utente, fisica del carosello e presentatore animato

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `confetti.js`
- Create: `app.js`

**Interfaces:**
- Consumes: `resolveParticipant`, `shouldTriggerSpin`, `computeRiggedSpinTarget` da `logic.js`; `WHEELS`, `HOST_LINES` da `data.js`.

- [ ] **Step 1: Creare `index.html`**

Struttura semantica con:
- Sezione inserimento nome (`#name-screen`)
- Sezione rifiuto (`#rejected-screen`) con testo dinamico e tasto "Ritenta"
- Sezione ruota (`#wheel-screen`) con titolo dinamico (`#wheel-title`), carosello ad anello continuo (`#carousel-viewport`, `#carousel-track`), indicatore centrale fisso, frecce sfoglia (`#prev-btn`, `#next-btn`), pulsante principale **"GIRA LA RUOTA!"** (`#spin-btn`), tasto cambia nome (`#back-btn`)
- Modale/overlay vittoria (`#win-modal`) con foto del premio vinto, titolo, bottone "Rigira" / "Cambia nome"
- Presentatore paffuto (`#host-companion`) con immagine (`#host-img`) e fumetto (`#host-bubble`)
- Canvas per i coriandoli (`#confetti-canvas`)

- [ ] **Step 2: Creare `styles.css`**

Stile festivo e curato, carosello responsivo con card fotografiche nitide, evidenziazione dell'elemento al centro, animazioni di movimento/rimbalzo del presentatore (`@keyframes`) su posizioni sicure (desktop ai lati, mobile in un'area dedicata o angolo che non copre i controlli).

- [ ] **Step 3: Creare `confetti.js` e `app.js`**

- `confetti.js`: `launchConfetti(canvas)` leggero su `<canvas>`.
- `app.js`:
  - Gestione stato schermate e submit nome.
  - Rendering circolare infinito del carosello (clonando/riciclando le card in base all'offset corrente in modo continuo e fluido).
  - Pointer events (`pointerdown`, `pointermove`, `pointerup`) per sfogliare manualmente piano e tracciare velocità istantanea: se al rilascio `shouldTriggerSpin(velocity)` è `true`, avvia automaticamente `startRiggedSpin(direction)`.
  - Animazione `requestAnimationFrame` con easing `cubic-bezier` / `1 - Math.pow(1 - t, 4)` fino a `computeRiggedSpinTarget(...)`, poi mostra vittoria + coriandoli + cambio posa presentatore.
  - Movimento periodico simpatico del presentatore tra punti di ancoraggio sicuri e aggiornamento del fumetto.

- [ ] **Step 4: Verificare sintassi JS e committare**

Run: `node --check app.js && node --check confetti.js`
Expected: exit code 0.
```bash
git add index.html styles.css confetti.js app.js
git commit -m "feat: implement interactive rigged wheel UI, animations and cartoon host"
```

---

### Task 5: Workflow GitHub Pages, verifica E2E nel browser e push

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: Aggiungere `.github/workflows/deploy.yml`**

Workflow ufficiale `actions/deploy-pages@v4` per pubblicare automaticamente il branch `main` su GitHub Pages.

- [ ] **Step 2: Eseguire test unitari e verifica visiva/funzionale nel browser**

1. `node --test tests/logic.test.mjs`
2. Avviare server locale (`python3 -m http.server 8080`) e usare il subagent `browser` per verificare:
   - Inserimento `"Marco"` → messaggio `"La fortuna è cieca ma a te non ti vede proprio, non ci sono regali per te. Ritenta."`
   - Inserimento `"Sara"` → titolo `"Vinci un biglietto per..."`, sfogliamento manuale, lancio con pulsante → atterra su **Gazzelle** con coriandoli.
   - Inserimento `"Simona"` → titolo `"Vinci ..."`, lancio → atterra su **Soldi** con coriandoli.
   - Controllo layout desktop e mobile (presentatore visibile, animato, non copre i bottoni).

- [ ] **Step 3: Committare workflow e fare push su GitHub**

```bash
git add .github/workflows/deploy.yml
git commit -m "ci: add GitHub Pages deployment workflow"
git push -u origin main
```
