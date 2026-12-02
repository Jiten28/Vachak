# वाचक · Vachak

**Live app: https://vachak.vercel.app/**

Open a Hindi, Sanskrit or English PDF and listen to it in a natural voice. Click any line to start reading from it.
Installable on **iOS, Android, Mac and Windows**; works offline; handles PDFs of 2,000+ pages (pages are read lazily).

- Repairs legacy-font Devanagari (e.g. Gita Press scans with embedded text) into proper Unicode.
- Bhagavad Gita (701 slokas) built in.
- **Natural voice pack** (Piper neural voices, run fully in the browser) downloaded once inside the app, then offline.
- **Story shelf**: 34 Hindi, English and Bengali stories (moral, motivational, bedtime), grouped as long night reads, break-time stories and quick stories. Stories read page by page, like the Gita, with no chapter headings.
- **Spiritual shelf**: Hanuman Chalisa, common mantras and stutis, and five aartis. Please proofread against your own printed copy.
- **Bengali stories** (6) read with your device's Bengali voice. More languages can be added the same way.
- **Sleep timer** (15 min to 1 hour, or end of page) with a gentle volume fade, **bookmarks and highlights** (long-press a line), **search** inside the Gita, stories and PDFs, **reading stats** with a day streak, a continue-reading card and a Sloka of the day.
- **Pronunciation fixes**: tell the app how a word should sound (Settings > Pronunciation fixes).
- **Seek bar**: a draggable progress dot on the player. Tap or drag to jump to any page or line and playback continues from there.
- Compact (Spotify-style) or full player, with scrolling titles and a voice/speed popover.
- 11 flat, three-colour themes (background, text, detail), e.g. Cocoa, Oat, Racing, Tamra, each in light and dark (or follow system). Platform-shaped UI: iPhone, Android, Windows, Mac (Settings > Interface style to preview).
- Optional setting to keep reading when the phone screen is locked.

## Deploy (GitHub Pages)
1. Create a repo, push this folder, Settings > Pages > Source: **GitHub Actions**.
2. The workflow in `.github/workflows/pages.yml` downloads the voice files at deploy time (`scripts/fetch-voices.mjs`) and publishes the site.
3. Open the Pages URL on a phone/computer and use **Install app** (iOS: Share > Add to Home Screen).

## Run locally
    python3 -m http.server 8000     # then open http://localhost:8000
Voices are only present after running `node scripts/fetch-voices.mjs`.

## Rebuild after editing
Edit `src/app.src.html`, then `python3 -I src/palettes.py && python3 -I src/stories.py && python3 -I src/build.py` (writes `index.html`, `sw.js` and the `data/` folder). Commit all three: the site is served as plain files.

How the pieces fit:
- `index.html` holds only the app and a small index of the Gita chapters and the story list (about 190 KB).
- `data/gita/<chapter>.json` and `data/story/<id>.json` hold the texts. The app fetches each one the first time it is needed.
- `sw.js` is generated from `src/sw.template.js`. It caches every app file on install under a name built from a hash of those files, so each new build refreshes the cache by itself. Do not edit `sw.js` by hand.
- `src/gita.json` and the story files in `src/` are the sources the build reads. Do not edit `data/` by hand.

## Notes and limits
- Scanned (image-only) PDFs have no text; OCR is not included.
- iOS Safari pauses audio when the screen locks unless the app is installed to the Home Screen.
- Check the licence of each Piper voice you ship (see `voices/README.md`).
- Libraries: PDF.js 6.5.438 legacy build (Apache-2.0, see `vendor/pdfjs/VERSION.txt` for hashes), piper-tts-web / onnxruntime-web (MIT).

## Security notes
- A strict Content-Security-Policy (script hashes, no `eval`, no third-party scripts) is embedded in `index.html` by `src/build.py`. `vercel.json` adds real response headers (`frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`); the in-page frame check remains as a fallback for hosts that cannot set headers, such as GitHub Pages.
- PDFs are parsed with PDF.js 6.5 (loaded only when you open a PDF) with `isEvalSupported: false`, XFA off and an image-size cap. Files must start with a PDF header and be under 400 MB. Every piece of PDF text is HTML-escaped before display.
- Files never leave the device and the app sends no text anywhere. The only network requests are the optional voice downloads from Hugging Face (no key, no personal data). The old Google Cloud voice was removed, and any key an earlier version saved is erased from the browser on load.
- Voice downloads are verified against the checksums published with the voice list. Set `PIPER_VOICES_REV` to a commit hash from the piper-voices repository to pin them to an exact version. GitHub Actions in the deploy workflow are pinned to commit hashes.
- Voice names and file paths from the voice list are validated before use.

## Adding stories or another language
Stories live in `src/stories.py`, `src/stories_long.py`, `src/stories_night.py`, `src/stories_expanded.py`, `src/stories_spiritual.py` (use `cat='spiritual'`) and `src/stories_bn.py` (one `book(...)` call each, with a `lang` code). Write paragraphs in order; they are split into pages automatically. Start a closing paragraph with `सीख:` or `Moral:` to style it as the moral. Run `python3 -I src/stories.py && python3 -I src/build.py`. A new `lang` code gets its own shelf tab automatically; add its display name to `LNAME` in `src/app.src.html`.

## Author
Created and maintained by **Jiten Kumar**, AI/ML Engineer and Data Scientist, Hyderabad, India.
GitHub: [Jiten28](https://github.com/Jiten28) · Live app: https://vachak.vercel.app/ · Repository: https://github.com/Jiten28/Vachak

The stories on the shelf are original retellings written for this project. Please keep this credit if you fork or reuse the project.

## Home, shelves and your Personal collection

- The app opens on a short splash, then **Home**: Continue reading, and four boxes (Gita, Stories, Spiritual, Personal collection). Each box opens its own screen of generated covers (no images are stored).
- **Personal collection** keeps PDFs you open in this browser's IndexedDB (metadata and progress in localStorage), so "continue where I stopped" works after a restart. Nothing leaves the device. A finished PDF's saved copy is removed automatically (Settings can turn this off) with a 10 second "Keep it" option. Each PDF has Reset progress and Remove from this device.
- The bottom bar shows the percentage read and can be dragged. For the Gita it follows verses across all 18 chapters.
- The Gita moves to the next chapter by itself and shows a "Gita complete" card at the end. For stories, spiritual items and PDFs the app asks "Play next: <name>?" (Settings: Ask me / Play next / Stop). Nothing continues after the sleep timer ends.

## Search (step 4)
- Search icon on Home and on every shelf screen (Ctrl/Cmd+K on a computer). Works offline.
- Typo-tolerant, ignores nukta / anusvara / long-short vowel / ZWJ differences, matches word starts, and understands Roman spelling of Hindi words (krishna, dharma, karm yog) in both directions.
- Type a verse number such as 2.47 to jump straight to it. Chips narrow it to Gita, Stories, Spiritual or My PDFs (PDF titles only; to search inside a PDF open it and use Search in this book).
- "Search in this book" now uses the same fuzzy matching.

## Step 5
- Share a line as a picture: the share icon in the top bar makes a 1080x1350 card (Parchment / Night / Saffron) and shares or saves it. Made on the device; nothing is uploaded.
- Backup: Settings > Backup saves bookmarks, highlights, progress, stats and pronunciation fixes to a .json file; Restore merges a file back in. PDFs are not included.
- Learn by repeating: player menu (the sliders button) > Learn by repeating: read each line x2, x3, x5 or looped, with an optional pause so you can say it yourself.
