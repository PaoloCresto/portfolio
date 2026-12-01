# CONTENT.md — Fonte unica dei contenuti (v2)

Regole per chi implementa:
- Usa SOLO i testi di questo file. Non inventare, non riscrivere, non uniformare.
- `[DA FORNIRE]` = manca: lascia un segnaposto vuoto con commento HTML e segnalalo nel rapporto.
- Tutti i testi, comprese le trascrizioni dai layout, sono **approvati dall'autore**. `[DA FORNIRE]` resta solo per ciò che non esiste ancora (video, progetti, anteprime brevi delle bolle).
- `[ANOMALIA]` = incoerenza tra layout: riproduci il testo come scritto e segnalala, non correggerla.
- Fonti: `[v2]` layout v2 · `[CV]` CV · `[WEB_CV]` vecchio sito.
- Lingua del sito: italiano; i titoli restano come nei layout. Apostrofi tipografici (’) dove il layout li usa.
- La maiuscola dove indicata si ottiene con `text-transform: uppercase`: nell'HTML scrivi il testo normale. Il grassetto/corsivo si ottiene con `<strong>`/`<em>`.
- Dati NON da pubblicare: indirizzo completo, data di nascita, sesso, nazionalità.

---

## BILINGUE — titoli, navigazione, interfaccia e SEO (versione italiana) [APPROVATO]
Il sito è disponibile in italiano (radice `/`) e in inglese (`/en/`, testi in `CONTENT.en.md`). **Il layout è immutabile**: dove un'etichetta o un testo è più lungo, si adatta il testo (dimensione del carattere), mai il layout. Le incoerenze di lingua dei layout (per esempio COLLABORAZIONI/COLLABORATIONS) non si riproducono: ogni versione usa titoli coerenti con la propria lingua.

**Titoli italiani approvati** (sostituiscono quelli inglesi dei layout nella sola versione italiana):

| Pagina | Titolo IT | Titolo EN |
|---|---|---|
| Home, pulsante centrale | CHI SONO | ABOUT ME |
| About | CHI SONO | ABOUT ME |
| Skills | COMPETENZE | SKILLS |
| Projects | PROGETTI (desktop: I MIEI PROGETTI, "I MIEI" cremisi) | PROJECTS (desktop: MY PROJECTS) |
| Experiences | ESPERIENZE | EXPERIENCES |
| Collaborations | COLLABORAZIONI (desktop e mobile) | COLLABORATIONS |
| Contacts | I MIEI CONTATTI ("I MIEI" bianco, "CONTATTI" marrone) | MY CONTACTS |

Home, pillole: COMPETENZE, PROGETTI, ESPERIENZE, COLLABORAZIONI, CONTATTI; pulsante centrale: CHI SONO. Menu mobile: titolo MENU; voci HOME, CHI SONO, COMPETENZE, PROGETTI, ESPERIENZE, COLLABORAZIONI, CONTATTI. Tagline "BRAND & DIGITAL DESIGNER" identica nelle due lingue. "WORK IN PROGRESS" identico nelle due lingue.

**Stringhe di interfaccia (italiano)** [APPROVATO]:

| Elemento | Testo |
|---|---|
| Link "salta al contenuto" (visibile solo al focus) | Vai al contenuto |
| Tooltip di navigazione | Home · Chi sono · Competenze · Progetti · Esperienze · Collaborazioni · Contatti |
| Etichetta del pulsante menu mobile | MENU |
| Chiudi menu | Chiudi menu |
| Selettore lingua (IT / EN) | etichette "IT" e "EN"; nome accessibile "Cambia lingua: Italiano" / "Change language: English" |
| Video | Riproduci video · Metti in pausa · Disattiva audio · Attiva audio · Rivedi il video · Caricamento del video… · Impossibile caricare il video |
| Progetti | Progetto precedente · Progetto successivo · Apri il case study |
| Esperienze | Torna alle esperienze |
| Competenze | "{strumento}: {valore} su 100" (es. "Adobe Illustrator: 90 su 100") |
| Alt dei QR | Codice QR del profilo Instagram di Paolo Cresto · Codice QR del profilo LinkedIn di Paolo Cresto |

**SEO (italiano)** [APPROVATO] (sostituisce la tabella del prompt):

| Pagina | Title | Description |
|---|---|---|
| Home | Paolo Cresto — Brand & Digital Designer | Portfolio di Paolo Cresto, Brand & Digital Designer a Torino: brand design, graphic design e web design. |
| Chi sono | Chi sono — Paolo Cresto | Chi è Paolo Cresto: percorso, approccio alla progettazione e formazione, anche nel personal training. |
| Competenze | Competenze — Paolo Cresto | Competenze di brand e digital design e qualifica di Personal Trainer di II livello. |
| Progetti | Progetti — Paolo Cresto | I progetti di brand e digital design di Paolo Cresto. |
| Esperienze | Esperienze — Paolo Cresto | Esperienze professionali di Paolo Cresto in grafica, prestampa e consulenza. |
| Collaborazioni | Collaborazioni — Paolo Cresto | Collaborazioni con agenzie creative, studi di comunicazione e aziende. |
| Contatti | Contatti — Paolo Cresto | Email, telefono e profili social di Paolo Cresto. |

---

## HOME [v2]
- Titolo: PAOLO CRESTO · Tagline: BRAND & DIGITAL DESIGNER
- Pillole: SKILLS, PROJECTS, EXPERIENCES, COLLABORATIONS, CONTACTS. Pulsante centrale: ABOUT ME.

## MENU MOBILE [v2]
- Titolo: MENU. Voci, in ordine: HOME, ABOUT ME, SKILLS, PROJECTS, EXPERIENCES, COLLABORATIONS, CONTACTS. Voce attiva in arancio Bold. I trattini ai lati delle voci ("- HOME -") sono decorazione CSS, non testo. Chiusura: icona X.

## ABOUT ME [v2]
Titolo: ABOUT ME

**Testo desktop** (`PAOLO CRESTO` in grassetto Black, `Personal Trainer di II livello` in grassetto corsivo):
> Sono **PAOLO CRESTO**, Brand & Digital Designer freelance. Il mio lavoro consiste nel trasformare idee e obiettivi commerciali in identità visive riconoscibili, funzionali e orientate ai risultati. Non credo nel design fine a se stesso. Il mio background unisce la solidità tecnica della grafica editoriale e della prestampa all'uso avanzato dell'Intelligenza Artificiale per la creazione e l'animazione visiva. Ma ciò che definisce davvero il mio metodo è l'attenzione alla strategia: grazie alle esperienze nella consulenza immobiliare e alla mia passione per l'analisi finanziaria, affronto ogni progetto valutandone l'impatto economico, il target e la sostenibilità. Che si tratti di definire un logo, impaginare un catalogo o sviluppare contenuti digitali, porto sul tavolo ascolto attivo, rispetto rigoroso delle scadenze e la stessa disciplina che applico nel mio percorso parallelo come ***Personal Trainer di II livello*** presso l'Accademia Italiana Fitness (iscrizione all'Albo Nazionale AIF n. 66460, diplomi AIF, Libertas e MSP Italia per la disciplina CONI BI001, tesserino tecnico 2026, con studio di anatomia funzionale, programmazione personalizzata e gestione degli obiettivi a medio-lungo termine): obiettivi chiari, zero improvvisazione e massima cura per il dettaglio.

**Testo mobile** (stesso incipit, `PAOLO CRESTO` in grassetto; la parte finale è più corta):
> Sono **PAOLO CRESTO**, Brand & Digital Designer freelance. Il mio lavoro consiste nel trasformare idee e obiettivi commerciali in identità visive riconoscibili, funzionali e orientate ai risultati. Non credo nel design fine a se stesso. Il mio background unisce la solidità tecnica della grafica editoriale e della prestampa all'uso avanzato dell'Intelligenza Artificiale per la creazione e l'animazione visiva. Ma ciò che definisce davvero il mio metodo è l'attenzione alla strategia: grazie alle esperienze nella consulenza immobiliare e alla mia passione per l'analisi finanziaria, affronto ogni progetto valutandone l'impatto economico, il target e la sostenibilità. Che si tratti di definire un logo, impaginare un catalogo o sviluppare contenuti digitali, porto sul tavolo ascolto attivo, rispetto rigoroso delle scadenze e la stessa disciplina che applico nel mio percorso parallelo come Personal Trainer: obiettivi chiari, zero improvvisazione e massima cura per il dettaglio.

**Invito al video:** desktop «CLICCA IL VIDEO SE VUOI SAPERNE UN PO’ DI PIÙ >>>» (arancio, Bold) · mobile «GUARDAMI DA UN’ALTRA PROSPETTIVA» seguito da un triangolo rivolto in basso (▼, icona).

**Video:** [DA FORNIRE] Finché non esiste, il riquadro mostra "WORK IN PROGRESS".

**Formula di posizionamento: BRAND & DIGITAL DESIGNER** (decisione dell'autore). I layout SVG riportano ancora "Visual Designer": in questo file la formula è corretta e **prevale sul layout**.

## SKILLS [v2]
Titolo: SKILLS (resta fisso in tutti gli stati). **In ogni stato cambiano sia il pannello sinistro sia quello destro.**

### Stato iniziale (panoramica)
**Pannello sinistro — desktop** (etichette in grassetto):
> **BRAND & DIGITAL DESIGNER:** Identità di marca e logo design • Direzione visiva - Impaginazione editoriale e pubblicitaria - Preparazione file e gestione prestampa.
> **TECNOLOGIA & INNOVAZIONE:** Generazione e animazione visiva tramite strumenti di Intelligenza Artificiale - Progettazione grafica digitale per social media e web.
> **STRATEGIA & BUSINESS:** Analisi di mercato e del target - Problem solving creativo - Valutazione economica e ottimizzazione delle risorse di progetto.
> **SOFT SKILLS & RELAZIONE:** Ascolto attivo e consulenza al cliente - Confronto e mediazione delle idee - Disciplina, gestione del tempo e rispetto rigoroso delle scadenze.

**Pannello sinistro — mobile:** stessi quattro blocchi, tutto in maiuscolo, con "BRAND & DIGITAL DESIGN:" (senza la R finale).

`[ANOMALIA]` Separatori misti ("•" e "-"); nel layout desktop c'è un a capo prima di "- Valutazione economica"; nel mobile manca il trattino tra "Direzione visiva" e "Impaginazione". Riprodurre il desktop come scritto sopra, senza correggere.

**Due blocchi cliccabili — desktop:**
- «SCOPRI LE MIE SKILLS COME» + **BRAND & DIGITAL DESIGNER** (rosso scuro) + «>>>CLICCA QUI<<<» → `#brand-design`
- «SCOPRI LE MIE SKILLS COME» + **PERSONAL TRAINER** (rosso scuro) + «>>>CLICCA QUI<<<» → `#personal-trainer`

**Due pulsanti — mobile:** «SCOPRIMI COME» + **BRAND DESIGNER** → `#brand-design` · «SCOPRIMI COME» + **PERSONAL TRAINER** → `#personal-trainer`.

### Stato `#brand-design`
- Titolo: QUALIFICA PROFESSIONALE TRIENNALE IN GRAPHIC DESIGN
- Sottotitolo: | CNOS-FAP VALDOCCO — TORINO (la barra verticale iniziale è parte del layout)
- Testo (la lettera iniziale "P" è in grassetto; visualizzato in maiuscolo):
> Percorso formativo triennale dedicato ai fondamenti della comunicazione visiva, tipografia, grafica editoriale, software di progettazione e gestione del flusso di lavoro grafico e di stampa. Lavoro con metodo, obiettivi chiari e attenzione ai dati: il design non è solo estetica, ma uno strumento strategico per comunicare valore, ottimizzare risorse e supportare decisioni di business.
- Livelli (confermati dall'autore, scala su 100):

| Strumento | Livello | Etichetta testuale |
|---|---|---|
| Adobe Illustrator (Ai) | 90 | Adobe Illustrator |
| Adobe Photoshop (Ps) | 80 | Adobe Photoshop |
| Adobe InDesign (Id) | 70 | Adobe InDesign |
| Icona `</>` (`coding.svg`) | 80 | Coding |

### Stato `#personal-trainer`
**Pannello sinistro — desktop** (visualizzato in maiuscolo):
> **QUALIFICA TECNICA: PERSONAL TRAINER II LIVELLO / ISTRUTTORE**
> | ACCADEMIA ITALIANA FITNESS (AIF)
> Iscrizione Albo Nazionale AIF: n. 66460
> Diplomi di Qualifica: AIF, Libertas, MSP Italia | Disciplina: Ginnastica finalizzata alla salute e al fitness (Cod. CONI BI001).
> | **TESSERINO TECNICO AIF: ANNO SPORTIVO 2026 (LIVELLO II).**
> Competenze acquisite in programmazione personalizzata, anatomia funzionale, cura della persona, motivazione e gestione degli obiettivi a medio-lungo termine.

**Pannello sinistro — mobile** (maiuscolo solo nei titoli): stesso contenuto con "QUALIFICA TECNICA:" / "PERSONAL TRAINER II LIVELLO E ISTRUTTORE" e "| ACCADEMIA ITALIANA FITNESS" (senza "(AIF)").

**Pannello destro — desktop:**
> **CULTURA DELLA DISCIPLINA & BENESSERE (FITNESS):**
> L'allenamento costante mi ha trasmesso il valore del metodo, della pazienza e della dedizione quotidiana verso obiettivi tangibili.

**Pannello destro — mobile:** titolo «CULTURA DELLA DISCIPLINA & BENESSERE:» (senza "(FITNESS)"), stesso testo.

Nessun livello numerico in questo stato.

## PROJECTS [v2]
- Titolo: MY PROJECTS (desktop, "MY" cremisi) · PROJECTS (mobile).
- Progetti: [DA FORNIRE]. Il layout mostra card con "PROJECT"; finché non esistono: 5 card "WORK IN PROGRESS", non apribili.

## EXPERIENCES
- Titolo: EXPERIENCES.
- I layout v2 mostrano ancora lorem ipsum e "EXPERIENCE 1/2/3". I testi seguenti, tratti dal CV e dal vecchio sito, sono **approvati dall'autore** e prevalgono sul layout:
1. **Tirocinante Graphic Designer (retribuito) — Giorgio Risi SRL — Dicembre 2025 – Marzo 2026.** Tirocinio retribuito in grafica pubblicitaria con utilizzo di strumenti di Intelligenza Artificiale per la creazione, ottimizzazione e animazione di contenuti visivi, a supporto di progetti promozionali per brand e clienti, con approccio strutturato e orientato ai risultati.
2. **Collaboratore Consulente Immobiliare — Tempocasa Regio Parco — Aprile 2025 – Luglio 2025.** Attività di consulenza immobiliare con focus su gestione clienti, analisi di mercato, supporto alle trattative e individuazione di opportunità di investimento, rafforzando competenze analitiche, comunicative e di valutazione economica.
3. **Aiutante Stampatore e Impaginatore — Officine Poligrafiche di Torino — Novembre 2022 – Marzo 2023.** Supporto alle attività di prestampa e produzione grafica: preparazione file per la stampa, impaginazione di materiali editoriali e pubblicitari, gestione dei macchinari, controllo qualità e collaborazione con il team nel rispetto delle scadenze produttive.
- Nelle bolle compare un'anteprima breve; nel dettaglio il testo completo. [DA FORNIRE: anteprime brevi, se si vogliono diverse dal testo completo]

## COLLABORATIONS [v2]
- Titolo: COLLABORAZIONI (versione italiana, desktop e mobile) · COLLABORATIONS (versione inglese). I layout usano titoli di lingue diverse: vale la tabella bilingue.
- Testo principale:
> Credo nelle collaborazioni che funzionano perché ognuno porta al tavolo ciò che sa fare meglio. Come Brand & Digital Designer freelance affianco agenzie creative, studi di comunicazione e aziende che cercano un supporto operativo affidabile, veloce e già abituato ai ritmi del progetto. Mi inserisco nei flussi di lavoro esistenti senza attriti: dallo sviluppo di identità visive e layout editoriali fino alla preparazione tecnica per la prestampa e alla creazione di contenuti visivi tramite Intelligenza Artificiale. Lavoro con metodo, ascolto attivo e rispetto rigoroso delle scadenze, trasformando il brief in risultati concreti.
- Riquadro bianco, titolo: PARLIAMO DI UN PROGETTO
> Hai un picco di lavoro, un progetto da sbloccare o un'idea che cerca una direzione visiva solida? Che si tratti di una collaborazione spot o di un supporto continuativo per il tuo team, affrontiamo insieme obiettivi, tempi e risorse con la massima trasparenza. Scrivimi due righe su ciò di cui hai bisogno: ti rispondo in tempi rapidi per capire come posso darti una mano concreta.
- CTA: «CONTATTAMI ORA!!!» (desktop: grassetto corsivo sottolineato; mobile: grassetto) → `contacts/`. Destinazione confermata: pagina CONTACTS.

## CONTACTS [v2]
- Titolo: MY CONTACTS (MY bianco, CONTACTS marrone)
- Email: paolo.cresto1045@gmail.com → `mailto:paolo.cresto1045@gmail.com`
- Telefono: +39 347 314 0794 → `tel:+393473140794`
- Località: TORINO / ROBASSOMERO (ITALY)
- Instagram: https://www.instagram.com/paolocresto_/ · LinkedIn: https://www.linkedin.com/in/paolo-cresto-b25043379/
- QR (`assets/img/qr/instagram_QR.png`, `LinkedIn_QR.png`): verificati, puntano direttamente agli URL sopra. Nel layout il logo del social è sovrapposto al centro di ciascun QR.
- Nel layout mobile la riga del telefono ha l'icona spostata a destra e un tratto a "T" accanto: **è voluto** (riempie lo spazio). Riprodurre come nel layout; il tratto è decorativo.
