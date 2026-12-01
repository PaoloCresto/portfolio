# CONTENT.en.md — English content (counterpart of CONTENT.md)

Rules for the implementer:
- This file is the **only source** for the English version (`/en/...`). Do not translate anything yourself. Where something is missing, leave an empty placeholder with an HTML comment and report it.
- Markers are the same as in `CONTENT.md` and are left in Italian so they can be searched: `[DA FORNIRE]` = missing · `[ANOMALIA]` = inconsistency in the layouts, reproduce as written and report.
- **The layout is fixed.** Where an English string is longer or shorter than the layout, the text adapts to the layout (font size), never the other way round. Do not move, resize or reflow containers, pills, panels or lines.
- Uppercase is obtained with `text-transform: uppercase` only where the layout is uppercase; write normal text in the HTML. Bold/italic with `<strong>` / `<em>`.
- All texts, translations included, are **approved by the author**.
- Do not publish: full address, date of birth, sex, nationality.
- English variants are built **from the same structure as the Italian**, block by block, in the same order.

---

## Titles and navigation (English) [as in the layouts]
- Pages: ABOUT ME · SKILLS · PROJECTS (desktop: MY PROJECTS, "MY" in crimson) · EXPERIENCES · COLLABORATIONS (both desktop and mobile) · CONTACTS (title: MY CONTACTS, "MY" white and "CONTACTS" brown).
- Home: PAOLO CRESTO · BRAND & DIGITAL DESIGNER. Pills: SKILLS, PROJECTS, EXPERIENCES, COLLABORATIONS, CONTACTS. Central button: ABOUT ME.
- Mobile menu: title MENU; items HOME, ABOUT ME, SKILLS, PROJECTS, EXPERIENCES, COLLABORATIONS, CONTACTS.
- Placeholders (video and projects): WORK IN PROGRESS.

## Interface strings (English) [APPROVATO]
| Element | Text |
|---|---|
| Skip link (visible only on focus) | Skip to content |
| Navigation tooltips | Home · About me · Skills · Projects · Experiences · Collaborations · Contacts |
| Mobile menu button label | MENU |
| Close menu | Close menu |
| Language selector (IT / EN) | label "IT" and "EN"; accessible name "Cambia lingua: Italiano" / "Change language: English" |
| Video | Play video · Pause video · Mute · Unmute · Replay video · Loading video… · The video could not be loaded |
| Projects | Previous project · Next project · Open case study |
| Experiences | Back to experiences |
| Skills | "{tool}: {value} out of 100" (e.g. "Adobe Illustrator: 90 out of 100") |
| QR codes (alt) | QR code for Paolo Cresto's Instagram profile · QR code for Paolo Cresto's LinkedIn profile |

## SEO (English) [APPROVATO]
| Page | Title | Description |
|---|---|---|
| Home | Paolo Cresto — Brand & Digital Designer | Portfolio of Paolo Cresto, Brand & Digital Designer in Turin: brand design, graphic design and web design. |
| About Me | About Me — Paolo Cresto | Who Paolo Cresto is: background, design approach and training, including personal training. |
| Skills | Skills — Paolo Cresto | Brand and digital design skills and Level II Personal Trainer qualification. |
| Projects | Projects — Paolo Cresto | Brand and digital design projects by Paolo Cresto. |
| Experiences | Experiences — Paolo Cresto | Professional experience of Paolo Cresto in graphic design, prepress and consulting. |
| Collaborations | Collaborations — Paolo Cresto | Collaborations with creative agencies, communication studios and companies. |
| Contacts | Contacts — Paolo Cresto | Email, phone and social profiles of Paolo Cresto. |

---

## ABOUT ME
Title: ABOUT ME

**Desktop text** (`PAOLO CRESTO` in Black bold, `Level II Personal Trainer` in bold italic):
> I am **PAOLO CRESTO**, a freelance Brand & Digital Designer. My work is about turning ideas and business goals into recognizable, functional, results-driven visual identities. I don't believe in design for its own sake. My background combines the technical solidity of editorial graphics and prepress with the advanced use of Artificial Intelligence for visual creation and animation. But what truly defines my method is a focus on strategy: thanks to my experience in real estate consulting and my passion for financial analysis, I approach every project by weighing its economic impact, its target and its sustainability. Whether it's defining a logo, laying out a catalogue or developing digital content, I bring to the table active listening, strict respect for deadlines and the same discipline I apply in my parallel path as a ***Level II Personal Trainer*** at the Accademia Italiana Fitness (registered with the AIF National Register no. 66460, AIF, Libertas and MSP Italia diplomas for the CONI discipline BI001, 2026 technical card, with studies in functional anatomy, personalized programming and management of medium- to long-term goals): clear objectives, zero improvisation and maximum attention to detail.

**Mobile text:**
> I am **PAOLO CRESTO**, a freelance Brand & Digital Designer. My work is about turning ideas and business goals into recognizable, functional, results-driven visual identities. I don't believe in design for its own sake. My background combines the technical solidity of editorial graphics and prepress with the advanced use of Artificial Intelligence for visual creation and animation. But what truly defines my method is a focus on strategy: thanks to my experience in real estate consulting and my passion for financial analysis, I approach every project by weighing its economic impact, its target and its sustainability. Whether it's defining a logo, laying out a catalogue or developing digital content, I bring to the table active listening, strict respect for deadlines and the same discipline I apply in my parallel path as a Personal Trainer: clear objectives, zero improvisation and maximum attention to detail.

**Video prompt:** desktop «WANT TO KNOW MORE? CLICK THE VIDEO >>>» · mobile «SEE ME FROM ANOTHER ANGLE» followed by a down-pointing triangle (▼, icon).

**Video:** [DA FORNIRE] Until it exists, the box shows "WORK IN PROGRESS".

**Positioning formula: BRAND & DIGITAL DESIGNER** (author's decision). The SVG layouts still say "Visual Designer": the formula is corrected in this file, which **overrides the layout**.

## SKILLS
Title: SKILLS. **In every state both panels change.**

### Initial state (overview)
**Left panel — desktop** (labels in bold):
> **BRAND & DIGITAL DESIGNER:** Brand identity and logo design • Art direction - Editorial and advertising layout - File preparation and prepress management.
> **TECHNOLOGY & INNOVATION:** Visual generation and animation through Artificial Intelligence tools - Digital graphic design for social media and web.
> **STRATEGY & BUSINESS:** Market and target analysis - Creative problem solving - Economic evaluation and optimization of project resources.
> **SOFT SKILLS & RELATIONSHIPS:** Active listening and client consulting - Discussion and mediation of ideas - Discipline, time management and strict respect for deadlines.

**Left panel — mobile:** same four blocks, all uppercase, with "BRAND & DIGITAL DESIGN:" (no final R).

`[ANOMALIA]` Mixed separators ("•" and "-"); a line break before "- Economic evaluation" in the desktop layout; in the mobile layout the dash between "Art direction" and "Editorial" is missing. Reproduce the desktop version as written, without correcting.

**Two clickable blocks — desktop:**
- «DISCOVER MY SKILLS AS A» + **BRAND & DIGITAL DESIGNER** (dark red) + «>>>CLICK HERE<<<» → `#brand-design`
- «DISCOVER MY SKILLS AS A» + **PERSONAL TRAINER** (dark red) + «>>>CLICK HERE<<<» → `#personal-trainer`

**Two buttons — mobile:** «SEE ME AS A» + **BRAND DESIGNER** → `#brand-design` · «SEE ME AS A» + **PERSONAL TRAINER** → `#personal-trainer`.

### State `#brand-design`
- Title: THREE-YEAR PROFESSIONAL QUALIFICATION IN GRAPHIC DESIGN
- Subtitle: | CNOS-FAP VALDOCCO — TURIN (the leading vertical bar is part of the layout)
- Text (first letter "T" in bold; displayed in uppercase):
> Three-year training course dedicated to the fundamentals of visual communication, typography, editorial graphics, design software and management of the graphic and print workflow. I work with method, clear objectives and attention to data: design is not just aesthetics, but a strategic tool to communicate value, optimize resources and support business decisions.
- Levels (confirmed by the author, scale out of 100):

| Tool | Level | Text label |
|---|---|---|
| Adobe Illustrator (Ai) | 90 | Adobe Illustrator |
| Adobe Photoshop (Ps) | 80 | Adobe Photoshop |
| Adobe InDesign (Id) | 70 | Adobe InDesign |
| `</>` icon (`coding.svg`) | 80 | Coding |

### State `#personal-trainer`
**Left panel — desktop** (displayed in uppercase):
> **TECHNICAL QUALIFICATION: LEVEL II PERSONAL TRAINER / INSTRUCTOR**
> | ACCADEMIA ITALIANA FITNESS (AIF)
> AIF National Register registration: no. 66460
> Qualification diplomas: AIF, Libertas, MSP Italia | Discipline: Gymnastics for health and fitness (CONI code BI001).
> | **AIF TECHNICAL CARD: SPORTING YEAR 2026 (LEVEL II).**
> Skills acquired in personalized programming, functional anatomy, care of the person, motivation and management of medium- to long-term goals.

**Left panel — mobile** (uppercase only in headings): same content with "TECHNICAL QUALIFICATION:" / "LEVEL II PERSONAL TRAINER AND INSTRUCTOR" and "| ACCADEMIA ITALIANA FITNESS" (without "(AIF)").

**Right panel — desktop:**
> **A CULTURE OF DISCIPLINE & WELLBEING (FITNESS):**
> Consistent training has taught me the value of method, patience and daily dedication toward tangible goals.

**Right panel — mobile:** heading «A CULTURE OF DISCIPLINE & WELLBEING:» (without "(FITNESS)"), same text.

No numeric levels in this state.

## PROJECTS
- Title: MY PROJECTS (desktop, "MY" crimson) · PROJECTS (mobile).
- Projects: [DA FORNIRE]. Until they exist: 5 "WORK IN PROGRESS" cards, not openable.

## EXPERIENCES
- Title: EXPERIENCES. The layouts still show lorem ipsum. The following texts, taken from the CV, are **approved by the author** and override the layout:
1. **Graphic Designer Intern (paid) — Giorgio Risi SRL — December 2025 – March 2026.** Paid internship in advertising graphics using Artificial Intelligence tools to create, optimize and animate visual content, supporting promotional projects for brands and clients, with a structured, results-oriented approach.
2. **Real Estate Consultant (collaborator) — Tempocasa Regio Parco — April 2025 – July 2025.** Real estate consulting focused on client management, market analysis, negotiation support and identification of investment opportunities, strengthening analytical, communication and economic evaluation skills.
3. **Print Assistant and Layout Operator — Officine Poligrafiche di Torino — November 2022 – March 2023.** Support for prepress and graphic production activities: preparing files for print, laying out editorial and advertising materials, operating machinery, quality control and teamwork while meeting production deadlines.
- Bubbles show a short preview; the detail shows the full text. [DA FORNIRE: short previews, if different from the full text]

## COLLABORATIONS
- Title: COLLABORATIONS (desktop and mobile in the English version).
- Main text:
> I believe in collaborations that work because everyone brings to the table what they do best. As a freelance Brand & Digital Designer I support creative agencies, communication studios and companies looking for reliable, fast operational support that is already used to the pace of a project. I slot into existing workflows without friction: from developing visual identities and editorial layouts to technical prepress preparation and the creation of visual content through Artificial Intelligence. I work with method, active listening and strict respect for deadlines, turning the brief into concrete results.
- White box, heading: LET'S TALK ABOUT A PROJECT
> Have a work peak, a project to unblock or an idea looking for a solid visual direction? Whether it's a one-off collaboration or ongoing support for your team, we tackle goals, timing and resources together with full transparency. Write me a couple of lines about what you need: I'll reply quickly so we can work out how I can give you a concrete hand.
- CTA: «CONTACT ME NOW!!!» (desktop: bold italic underlined; mobile: bold) → `contacts/`.

## CONTACTS
- Title: MY CONTACTS
- Email: paolo.cresto1045@gmail.com → `mailto:paolo.cresto1045@gmail.com`
- Phone: +39 347 314 0794 → `tel:+393473140794`
- Location: TURIN / ROBASSOMERO (ITALY) ("Turin" in English; the Italian version says "TORINO")
- Instagram: https://www.instagram.com/paolocresto_/ · LinkedIn: https://www.linkedin.com/in/paolo-cresto-b25043379/
- QR codes as in `CONTENT.md` (same files, social logo overlaid at the center).
- In the mobile layout the phone row has the icon shifted right and a "T"-shaped stroke next to it: this is **intentional** (it fills the space). Reproduce as in the layout; the stroke is decorative.
