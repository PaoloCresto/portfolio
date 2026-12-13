# Portfolio — Paolo Cresto

Portfolio di Paolo Cresto, Brand & Digital Designer. HTML5, CSS3 e JavaScript vanilla, senza framework né librerie esterne. Pubblicato con GitHub Pages: https://paolocresto.github.io/portfolio/

## Struttura
Pagina unica con sette sezioni (`#home`, `#about`, `#skills`, `#projects`, `#experiences`, `#collaborations`, `#contacts`), navigabile con lo scroll e con le ancore. La versione inglese (`/en/`) è prevista come copia statica.

- `index.html` — pagina italiana
- `assets/css/` — `tokens.css`, `base.css`, `components.css`, `motion.css` e un file per sezione in `sections/`
- `assets/js/` — un modulo per funzione (`home.js`: linee e deriva delle pillole)
- `assets/fonts/` — Poppins (woff2)
- `assets/icons/` — icone SVG
- `assets/img/` — sfondi, loghi, QR, immagine Open Graph
- `design/` — layout e documenti di lavoro, **non versionata** (`.gitignore`)

## Scelte note
- **Layout immutabile:** ogni misura è in unità `--u` (1 unità = 1 px del viewBox del layout, desktop 1440×810, mobile 810×1440).
- **Contrasti:** alcune combinazioni (arancio su bianco, bianco su arancio chiaro) sono sotto il rapporto AA, per fedeltà al design approvato.
- **Sfondi:** le immagini hanno la risoluzione fornita (1376×768 e 768×1376) e non vengono ritoccate.
- **Home:** le linee sono generate in JavaScript con spessore fisso di 6 px; le pillole derivano lentamente dentro i margini del layout. Con `prefers-reduced-motion` restano ferme.

## Da completare
Sezioni About, Skills, Projects, Experiences, Collaborations, Contacts; video di presentazione e progetti (segnaposto "WORK IN PROGRESS"); versione inglese; `OFL.txt` di Poppins in `assets/fonts/`.
