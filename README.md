# Mara Voss — Galerie personală

Model de site pentru un tânăr artist vizual emergent: o galerie personală în format digital, simplă și editorială, cu accent pe lucrări, povestea artistei și achiziție.

> **Important:** „Mara Voss”, biografia, lucrările, expozițiile, prețurile, adresa de email și conturile de social media sunt **conținut fictiv de demonstrație**. Operele din galerie sunt ilustrații vectoriale create special pentru acest model, iar portretul din secțiunea Despre este o fotografie stock temporară (Pexels). Toate pot fi înlocuite cu lucrările și fotografiile reale ale artistului.

---

## Cum se rulează

Ai nevoie de Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5174
npm run build      # generează folderul dist/
npm run preview    # http://localhost:4174 (testează build-ul de producție)
```

Porturile `5174` / `4174` au fost alese intenționat ca să nu intre în conflict cu TripLens (`5173` / `5000`).

Build-ul este un site static: folderul `dist/` poate fi urcat direct pe Netlify, Vercel, Cloudflare Pages, GitHub Pages sau orice hosting clasic. `vite.config.js` folosește `base: "./"`, deci merge și într-un subdirector.

### Publicare automată pe GitHub Pages

Repository-ul publică automat folderul `dist/` prin GitHub Actions, la fiecare push pe `main` (workflow: `.github/workflows/deploy.yml`).

- **Site live:** https://mateiluca011.github.io/Gallery_example/
- `node_modules/` și `dist/` rămân ignorate în `.gitignore`; GitHub le reconstruiește în cloud cu `npm ci` + `npm run build`.
- Nu urca niciodată `node_modules/` în repository.

---

## Ce conține modelul

- **Hero** cu numele artistei, statement scurt, lucrarea-manifest „Prag”, etichetă de galerie și emblemă rotitoare.
- **Bandă animată** cu disciplinele și cuvintele-cheie ale practicii.
- **Galerie** cu 6 lucrări originale, layout editorial asimetric, filtre pe categorii (Pictură, Pe hârtie, Obiect), statusuri (Disponibilă / Rezervată / Colecție privată) și prețuri.
- **Modal de lucrare** cu vizualizare mărită, descriere, specificații, dotări, navigare anterioară/următoare, tastatură (← → Esc) și modul **„Pe perete”** — o previzualizare a lucrării înrămate, la scară, pe un perete.
- **Despre artist** cu fotografie de atelier, biografie, fișă de identitate artistică și procesul de lucru în 3 pași.
- **Statement** pe fond vermilion, cu fragment din caietul de atelier.
- **Expoziții & traseu** cu expoziții personale, de grup, rezidențe și următoarea oprire.
- **Contact & achiziție**: pași pentru cumpărare, date de contact, formular cu validare, precompletare automată din modal („Solicită detalii”) și stare de succes.
- **Footer** cu semnătură mare, navigare, ora locală a Bucureștiului și copyright.

### Detalii de design & tehnică

- Fără framework: HTML semantic + CSS modern + JavaScript vanilla, bundle-uit cu Vite.
- Fonturi self-hosted (fără cereri externe): **Instrument Serif**, **Manrope**, **DM Mono** — licență SIL Open Font License. Sunt incluse atât subsetul `latin`, cât și `latin-ext`, astfel încât ă, â, î, ș și ț să fie desenate de același font, fără caractere de rezervă.
- Paletă restrânsă: os, cerneală, un singur accent vermilion; granulație fină de hârtie peste tot site-ul.
- Interacțiuni: loader cu perdea, tilt 3D subtil pe lucrarea din hero, reveal la scroll, scroll-spy în navigație, bară de progres. Cursorul este cel nativ al browserului, pe toată pagina și pe butoane.
- Accesibilitate: contrast verificat, focus vizibil, `aria-*` pe controale, capcană de focus în modal, închidere cu Esc, suport `prefers-reduced-motion`, meniu mobil navigabil.
- Fără dependențe externe la runtime (fără CDN-uri, fără Google Fonts, fără analytics).

### Adaptare automată pe dispozitive (responsive)

Site-ul folosește un singur cod sursă, iar aspectul se schimbă automat în funcție de lățimea și orientarea ecranului, fără redirecturi și fără versiuni separate:

- **Telefoane (până la ~640 px):** hero pe o coloană, galerie cu o lucrare pe rând, modal pe tot ecranul, formular pe o coloană, meniu mobil.
- **Tablete mici (641–900 px):** galerie cu 2 coloane decalate, hero pe o coloană, meniu mobil. În orientare landscape, modalul de lucrare trece automat pe 2 coloane (lucrarea în stânga, detaliile derulabile în dreapta).
- **Tablete mari, laptopuri și desktop (901 px+):** navigație completă, galerie editorială asimetrică, modal cu lucrarea și detaliile alăturate; hero în 2 coloane de la 961 px.
- **Fluid:** titlurile, spațiile și containerul folosesc `clamp()` și unități relative, deci scala se ajustează continuu între breakpoint-uri.
- **Imagini adaptate rezoluției:** portretul are trei variante (`portrait-640.jpg`, `portrait-960.jpg`, `portrait.jpg`), alese automat de browser prin `srcset` + `sizes` în funcție de dimensiunea afișată și densitatea pixelilor ecranului. Lucrările sunt SVG, deci rămân clare la orice rezoluție.
- **Compatibilitate:** se păstrează `100vh` ca fallback înainte de `100svh` pentru browserele mai vechi.

### Teste efectuate pe model

- Build de producție verificat (`npm run build`).
- Testat în Chrome headless pe 23 de formate de ecran între 320×568 și 2560×1440 — telefoane (320, 360, 375, 390, 412, 430, 599, 640 px), telefoane în landscape (667×375, 844×390, 915×412), tablete (600×960, 768×1024, 820×1180, 834×1194, 1024×1366, 1024×768, 1194×834, 1024×600), laptopuri și desktop (1366×768, 1536×864, 1920×1080, 2560×1440) — fără overflow orizontal, fără erori în consolă.
- Verificată selecția automată a rezoluției portretului prin `srcset`: telefon DPR 2 → `portrait-960.jpg`, telefon DPR 3 / desktop DPR 2 → `portrait.jpg`, desktop DPR 1 → `portrait-640.jpg`.
- Fluxuri testate: filtre galerie, modal + „Pe perete” + navigare cu tastatura, precompletare formular din modal, validare, trimitere demo, reset, meniu mobil.
- Lighthouse (build de producție): **Accesibilitate 100, Best Practices 100, SEO 100, Performanță ~87** (punctajul de performanță poate varia; pagina are ~170 KB la prima încărcare).

---

## Structura proiectului

```text
site-artist/
├─ index.html                  # scheletul paginii și textele editoriale
├─ public/
│  ├─ artworks/                # lucrările (SVG) + portret 640/960/1400 px
│  ├─ favicon.svg
│  ├─ og-image.png             # imaginea de partajare 1200×630
│  └─ robots.txt
├─ src/
│  ├─ assets/fonts/            # fonturi woff2
│  ├─ data.js                  # lucrările, categoriile, descrierile, statusurile, prețurile
│  ├─ main.js                  # logica: galerie, filtre, modal, formular, meniu, scroll
│  └─ styles.css               # tot designul, responsive și reduced-motion
├─ package.json
└─ vite.config.js
```

---

## Cum personalizezi modelul

### 1. Identitate, texte, date de contact

Aproape toate textele sunt direct în `index.html`. Caută și înlocuiește:

- `Mara Voss` → numele artistului / artistei;
- `hello@maravoss.ro`, `@maravoss.art`, linkurile de Instagram;
- textele din hero, despre, statement, expoziții, contact;
- numele din footer și din `meta`-tagurile SEO / Open Graph.

Titlul, descrierea și imaginile de partajare sunt în `<head>`: actualizează `og:image` cu propria imagine (ideal 1200×630 px).

### 2. Lucrările din galerie

Toate datele lucrărilor sunt centralizate în `src/data.js`:

```js
{
  id: "prag",                     // folosit pentru deschiderea modalului
  index: "01",
  title: "Prag",
  year: 2026,
  category: "pictura",            // pictura | hartie | obiect
  categoryLabel: "Pictură",
  medium: "Acrilic, pastel uleios și nisip pe pânză",
  dimensions: "120 × 150 cm",
  status: "available",            // available | reserved | private
  statusLabel: "Disponibilă",
  price: "2.400 €",
  image: "./artworks/prag.svg",
  width: 1000, height: 1250,      // ajută la încărcarea fără salt de layout
  alt: "…",
  description: "…",
  notes: ["…", "…"],
  layout: "1",                    // 1–6: poziția în grila editorială
  frame: "painting",              // painting | paper | object
  room: true                      // afișează butonul „Pe perete”
}
```

- Numărul de lucrări din filtre se calculează automat.
- `layout` poate fi repetat ciclic 1→6 pentru a adăuga mai multe lucrări.
- Pe ecrane mici grila trece automat la 2 coloane (tabletă) și 1 coloană (telefon).

### 3. Imaginile lucrărilor

Înlocuiește fișierele din `public/artworks/` cu fotografii reale ale lucrărilor (ideal JPG/WebP, 1600–2400 px pe latura mare, sub ~400 KB bucata) și actualizează `image`, `width`, `height`, `alt` și, dacă e nevoie, `frame` în `src/data.js`.

- `frame: "painting"` → ramă de lemn în previzualizarea „Pe perete”;
- `frame: "paper"` → mat alb + ramă neagră;
- `frame: "object"` + `room: false` → fără previzualizare pe perete.

Portretul din secțiunea Despre este `public/artworks/portrait.jpg` — o fotografie stock temporară de pe Pexels ([Portrait of Woman with Paintbrush](https://www.pexels.com/photo/portrait-of-woman-with-paintbrush-20707008/)), folosită ca placeholder, împreună cu variantele sale `portrait-640.jpg` și `portrait-960.jpg` (folosite automat prin `srcset`). Înlocuiește-le cu o fotografie reală a artistului (proporție 4:5, ideal 1400 px lățime; decupajul este reglat din `object-position` în `src/styles.css`) — păstrează cele trei lățimi sau elimină `srcset`/`sizes` din `index.html`.

### 4. Formularul de contact

În acest model, formularul este **doar demonstrativ**: validează câmpurile și afișează starea de succes, dar nu trimite date nicăieri. În `src/main.js` există un comentariu clar la locul unde se face trimiterea.

Pentru lansare, conectează-l la una dintre variantele:

- **Formspree / Basin / Getform** — cel mai simplu, schimbi `action` și trimiți `fetch`;
- **Netlify Forms** — adaugi `data-netlify="true"` și `name` pe formular;
- **EmailJS** — trimiți direct din browser;
- **Backend propriu** (Node/PHP/Formspree) cu protecție anti-spam (honeypot + rate limit).

După conectare, elimină nota „Formular demonstrativ · nu se trimit date” și ajustează textul din starea de succes.

---

## Ce mai este nevoie pentru lansarea reală

1. **Conținut real**: nume, biografie, CV, fotografii profesionale ale lucrărilor, dimensiuni, tehnici, prețuri, statusuri, expoziții reale, date de contact și social media reale.
2. **Domeniu + hosting**: cumpără domeniul (ex. `maravoss.ro`), urcă `dist/` pe Netlify / Vercel / Cloudflare Pages / hosting clasic, activează HTTPS.
3. **Email profesional**: `hello@domeniul-tău.ro` (Google Workspace, Fastmail sau redirect simplu).
4. **Formular conectat** la un serviciu real de email + protecție anti-spam.
5. **Pagini legale**: Politică de confidențialitate, Termeni și condiții, Politică de cookies (obligatorii dacă apare formular, newsletter sau analytics). Completează informarea GDPR de lângă checkbox.
6. **SEO tehnic după domeniu**: actualizează `og:image` cu URL absolut, adaugă `sitemap.xml`, `canonical`, înscrie site-ul în Google Search Console; opțional date structurate `Person` / `VisualArtist`.
7. **Analytics (opțional)**: Plausible, Fathom sau Vercel Analytics — alese pentru respectarea intimității; fără cookie-uri sau cu consimțământ.
8. **Proces de vânzare**: decizie privind curierul/ambalajul, certificatul de autenticitate, facturarea, politica de retur și eventualele opțiuni de plată online (Stripe, transfer bancar).
9. **Actualizare ușoară a conținutului**: la volum mic, editarea `src/data.js` este suficientă. Dacă vrei să adaugi lucrări fără cod, se poate muta galeria într-un CMS headless (Sanity, Contentful, Decap CMS) sau se pot genera pagini statice din markdown.
10. **Extensii utile**: pagină proprie pentru fiecare lucrare (URL partajabil), jurnal de atelier, newsletter, listă de așteptare pentru lucrări rezervate, versiune bilingvă RO/EN, print shop pentru ediții limitate.

---

## Note

- Lucrările din `public/artworks/` (cu excepția lui `portrait.jpg`) sunt SVG-uri cu filtre și texturi generate pentru acest model; pot fi păstrate ca direcție vizuală sau înlocuite cu operele reale. Fotografia `portrait.jpg` provine de pe Pexels și este un placeholder temporar.
- Fonturile sunt incluse local în `src/assets/fonts/` și se pot folosi liber conform licenței SIL OFL.
- Contextul de lucru: `AGENTS.md` din rădăcina proiectului menționează convențiile TripLens (porturile 5000/5173). Acest site este independent și folosește intenționat porturile 5174 / 4174.
