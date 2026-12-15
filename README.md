# SheBuilds Cameroon 2027

Website for SheBuilds Cameroon 2027, a girls in STEM hackathon organised by Let's Talk Tech in Bamenda, Cameroon, on 23 to 25 April 2027.

## Pages

- `index.html` is the current live site. It's one file with no build step.
- `preview.html` is the redesigned site. Once it's approved, it replaces `index.html`.
- `hero.html` was the first hero prototype. It now sends visitors to `preview.html`.

## The redesign (`preview.html`)

The aim is a calm, editorial page that breathes: one idea per screen, lots of space, and motion only where it means something.

- **Two surfaces, one accent.** Ink (`#0f0f0d`) and paper (`#efede7`) sections alternate. Toghu gold (`#ffc21a`) is the only accent, so it always points at something: the apply button, the live countdown, the "Builds" in the wordmark.
- **Two typefaces.** Archivo, a variable font with a width axis, for everything big. Fragment Mono for small labels, times and numbers. Big words sit next to tiny labels.
- **Hairline grid.** Thin rules, square buttons, no shadows, glows or tilted cards.
- **Motion.**
  - Smooth scrolling (Lenis).
  - Headings rise in line by line. Photos open like a blind.
  - Numbers count up, and labels "scramble" in.
  - LEARN, BUILD and PITCH widen from narrow to wide as you scroll past.
  - The photo slider can be dragged, swiped, or moved with the arrow keys.
- **Sabi.** A 3D robot (three.js) in a toghu top and an embroidered cap. She holds a split-flap sign. Tap or click her and she waves, flips the sign and says a line in Pidgin or French, with an English translation under it.
- **Live details.** A Bamenda clock in the nav and footer. An odometer countdown to the next date: applications open, applications close, then the weekend.

### Sections

1. Hero: wordmark, Sabi, key facts and the countdown.
2. What it is, with the headline numbers.
3. How it works: LEARN, BUILD, PITCH.
4. Why: about 1 in 6 university STEM students in Cameroon is a woman (National Institute of Statistics, 2023).
5. The five challenge tracks.
6. Photos of Let's Talk Tech trainees.
7. The weekend programme.
8. Who can apply, and how the event stays safe and accessible.
9. Key dates and judging.
10. Partner tiers.
11. FAQ.
12. Footer with contacts.

### Apply button and dates

The dates live at the top of `src/site.js`:

- `OPENS`, `CLOSES`, `STARTS` and `ENDS` are the key dates.
- `APPLY_URL` is the application form link. **Fill this in before 11 Feb 2027**, then run `npm run build`.

Until applications open, the apply buttons say "Remind me" and open an email to pr@letstalkteck.org. While applications are open they say "Apply now". To preview the open state early, add `?open` to the address (`preview.html?open`).

Sabi's lines are in `LINES` in `src/site.js`. Please have a Pidgin and a French speaker on the team check them.

### Speed and access

- All text is real HTML text. Nothing important is inside the 3D.
- The page script is about 15 KB gzipped. Sabi's 3D code (about 145 KB gzipped) loads after the page.
- On Save-Data or 2G, or if WebGL fails, a still picture of Sabi (`assets/img/sabi.webp`) shows instead.
- With "reduce motion" turned on, nothing slides or stretches and all content shows at once.
- The menu, FAQ, slider and Sabi all work with a keyboard.
- Fonts are self-hosted: Archivo and Fragment Mono, both under the SIL Open Font License (licences in `assets/fonts/`).
- Photos are WebP, at most 1280 px wide, with camera data (EXIF) removed.

## Files

```
preview.html            the redesigned page
assets/css/site.css     its styles
assets/js/*.min.js      built JavaScript (committed, so hosting needs no build)
assets/img/photos/      photos from Let's Talk Tech trainings in Bamenda
assets/img/sabi.webp    still picture of Sabi
assets/fonts/           self-hosted fonts and their licences
src/site.js             page logic: content, scrolling, reveals, slider, countdown, Sabi's lines
src/sabi.js             Sabi the robot (three.js)
tools/render-sabi.html  helper to re-render Sabi's still picture
```

## Working on it

The page itself needs no build: serve the folder with any static host (GitHub Pages, Netlify, Cloudflare Pages). To view it locally, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/preview.html.

After changing anything in `src/`, rebuild the JavaScript:

```bash
npm install
```

```bash
npm run build
```

Contact: pr@letstalkteck.org · https://letstalkteck.org/
