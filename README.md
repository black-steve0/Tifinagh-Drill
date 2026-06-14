# Tifinagh Drill

A tiny, fast, no-build flashcard drill for learning the 19 letters of the
Neo-Tifinagh alphabet. Pure HTML/CSS/JS — no dependencies, no build step.

## How it works

- **Glyph → Sound** (default): a Tifinagh letter appears large on the
  "tablet". Type the Latin sound and hit **Enter**. Hit **Enter** again to
  move on.
- **Sound → Glyph**: a Latin sound appears. Tap (or press **1–4**) to pick
  the matching glyph.
- Letters you keep missing show up more often. Letters you get right three
  times in a row are marked **mastered**.
- Tap any glyph in the alphabet grid at the bottom to **focus** your drill
  on just that letter (or a handful of letters) — tap again to clear.
- Progress is saved in your browser (`localStorage`), so it's still there
  next time you open the page. Use **Reset progress** to start over.

Everything runs entirely client-side — open `index.html` and go.

## Deploying to GitHub Pages

1. Create a new repository on GitHub (e.g. `tifinagh-drill`).
2. Push these three files (`index.html`, `style.css`, `script.js`) — and
   this `README.md` if you like — to the repository's default branch:

   ```bash
   git init
   git add .
   git commit -m "Tifinagh drill"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to "Deploy from a
   branch", branch `main`, folder `/ (root)`. Save.
5. After a minute or two, your site will be live at:

   ```
   https://<your-username>.github.io/<your-repo>/
   ```

## Customizing the letter set

All letters live in one array at the top of `script.js`:

```js
const LETTERS = [
  { id: "a", tif: "ⴰ", mod: "", latin: "a" },
  // ...
  { id: "gw", tif: "ⴳ", mod: "ʷ", latin: "gw" },
];
```

- `tif` is the base Tifinagh glyph.
- `mod` is an optional modifier shown as a small superscript (used for
  `ⴳʷ` = "gw"). Leave it as `""` for plain letters.
- `latin` is the transliteration the drill checks your answer against.

Add, remove, or reorder entries to fit whatever set of letters (or other
language) you want to drill.
