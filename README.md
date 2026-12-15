# SheBuilds Cameroon 2027

Website for SheBuilds Cameroon 2027, a girls in STEM hackathon organised by Let's Talk Tech in Bamenda, Cameroon, on 23 to 25 April 2027.

## Two pages for now

- `index.html` is the current live site. It's one file with no build step.
- `hero.html` is the new hero, built as a prototype. Once it's approved, the rest of the site moves to this style.

## The new hero (`hero.html`)

The look is "Grassfields Futurism": the colours and patterns of the toghu, the Bamenda Highlands at dusk, and a friendly 3D robot.

- **Wordmark.** SHEBUILDS 2027 in huge extruded letters. Each letter tilts with the mouse and drifts away as you scroll.
- **Toghu sun.** A toghu-embroidery sun, drawn in SVG. Its rings turn slowly and the zigzags "stitch" themselves in.
- **Hills.** Five layers of Highland ridges with mist, town lights and fireflies, all moving with the mouse (parallax).
- **Sabi.** A 3D robot in three.js. She wears a toghu top and an embroidered cap, and holds a split-flap sign that cycles messages ("APPLY FROM / 11 FEB '27", "NO CODE? / NO WAHALA!"). She watches the cursor and blinks. Click or tap her for a line in Pidgin, French or English, plus confetti. Drag sideways to spin her. She can also be reached with the keyboard.
- **Photo cards.** Pictures from Let's Talk Tech trainings, floating at different depths.
- **Bannerman's turaco.** A small bird that sometimes flies across the hero. It lives only in the Bamenda Highlands. Click it.
- **Departure-board countdown.** Counts down to applications opening (11 Feb 2027), then to applications closing (19 March 2027), then to the event.
- **Below the hero.** A ribbon in English, Pidgin and French, and a row of real trainee portraits.

### Apply button and dates

The dates live at the top of `src/hero.js`:

- `OPENS`, `CLOSES` and `STARTS` are the key dates.
- `APPLY_URL` is the application form link. **Fill this in before 11 Feb 2027.**

Until applications open, the apply buttons say "Remind me" and open an email to pr@letstalkteck.org. To preview the open state early, add `?open` to the address (`hero.html?open`).

### Speed and access

- All text is real text, not part of the 3D.
- The robot's 3D code (about 145 KB gzipped) loads after the page. On Save-Data or 2G, and if WebGL fails, a still picture of Sabi (`assets/img/sabi.webp`) shows instead.
- With "reduce motion" turned on, nothing moves and Sabi stands still.
- Animation pauses when the hero is off screen or the tab is hidden.
- Fonts are self-hosted: Unbounded and Bricolage Grotesque, both under the SIL Open Font License (licences in `assets/fonts/`).
- Photos are WebP, with camera data (EXIF) removed.

## Files

```
hero.html               the new hero page
assets/css/hero.css     its styles
assets/js/*.min.js      built JavaScript (committed, so hosting needs no build)
assets/img/ltt/         photos from Let's Talk Tech trainings
assets/img/sabi.webp    still picture of Sabi
assets/fonts/           self-hosted fonts and their licences
src/hero.js             page logic: scene, parallax, countdown, Sabi's lines
src/sabi.js             Sabi the robot (three.js)
tools/render-sabi.html  helper to re-render Sabi's still picture
```

## Working on it

The page itself needs no build: serve the folder with any static host (GitHub Pages, Netlify, Cloudflare Pages). To view it locally, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/hero.html.

After changing anything in `src/`, rebuild the JavaScript:

```bash
npm install
```

```bash
npm run build
```

Contact: pr@letstalkteck.org · https://letstalkteck.org/
