# Muhammad Radithia Fatir’s portfolio

A statically exported Next.js App Router portfolio in English and Indonesian. It includes a desktop companion with a voice, a simulation where cats evolve to walk, a chili leaf disease check that runs in the browser, a chili price forecasting project, three competition case studies, real experiment figures, and a public CV.

## Run locally

Use Node.js 22 or 24 with npm. From the project directory, run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The Indonesian edition is at /id/. The language buttons keep the current article or section and save the selected language in browser storage. Visiting the homepage again restores that preference.

## Update the content

Edit **src/content/portfolio.ts**. Each translated string pairs English and Indonesian with `bi(en, id)`.

- **Identity and contact.** Update `profile` for name, university, email, CV, and social profiles. Add a LinkedIn URL to `profile.links` when the correct profile is available.
- **Projects.** Edit the corresponding `projects` entry for the title, description, methodology, data, experiments, limitations, figures, and lessons. The slug creates a page in both languages. Set `repo` to a verified source URL.
- **Scores.** Use `publicScore` with `scoreLabel` for the selected public value and `earlier` for historical public observations. Competition placement and public score are separate facts.
- **Certificates and achievements.** Append a verified record to `achievements` with an ISO date, bilingual title, issuer, type, and optional evidence URL. Valid types are `competition`, `certificate`, `course`, and `academic`. Records appear in descending date order and can be filtered by type. The section appears once it has an entry.
- **Other projects.** Six editable entries from the brief are in `archive`. Confirm the description and project type, add a URL if one exists, and set `published: true`. Published entries appear in a simpler list beneath the featured work.
- **Game.** The browser game has its own section and lives in `public/game/`; its text and clip list are in `game` in `portfolio.ts`. `src/components/game.tsx` draws the clips as a mosaic that sharpens into 3D, runs the hand-drawn pixel sprites, and lights each key when it was pressed in the clip (`src/content/game-cues.json`). `?darah=0` in the link starts the game without blood.
- **Letter.** `src/components/letter.tsx` flips a sealed letter into view once per visit; it holds two letters in animated frames, the game in front and the leaf check tucked behind, and a button makes them trade places. Its text is in `game.letter` in `portfolio.ts`. To see it again, close the tab and open the site in a new one. The background and letter are drawn by `python scripts/game-art.py` (needs numpy and pillow).
- **Animated frames.** `src/components/aura.tsx` fills the wide border of any `.framed` element: `skills` cycles through fire, lightning, darkness, and light, and `leaves` drops healthy and sick chili leaves.
- **Leaf check.** `src/components/leaf.tsx` runs the model in `public/daun/model/` with ONNX Runtime Web, so photos stay on the visitor’s device. Text, test results, and data credits are in `src/content/leaf.ts`. `public/_headers` lets Netlify use several processor cores; without it the check still works, only slower. The model answers at 85% confidence or more, a limit chosen from tests on six unseen photo sources.
- **Walking cats.** `public/kucing/` is a copy of the page files from [kucing-belajar-jalan](https://github.com/rahif123/kucing-belajar-jalan); change them there and copy them back. `src/components/walkers.tsx` loads the page in a frame when the visitor presses start, and the frame follows the theme and language. The results table is in `src/content/cats.ts`. The cat model is “3d modelling my cat: Fripouille” by guillaume bolis (CC BY 4.0, modified), so the credit line in `index.html` must stay.
- **Tsumii.** `public/tsumii/` holds the video and poster from [saga](https://github.com/rahif123/saga), where `python -m alat.buat_video` renders them; change them there and copy them back. The player is in `src/components/tsumii.tsx`. `dunia.html`, `dunia/`, `pustaka/`, and `suara/` are her 3D world, copied from `web/` in the same repository; `?demo` runs it without the app, and visitors load it by pressing a button. Keep the voice credit under the video.
- **Bangkit.** `public/bangkit/` is generated from the app’s own files; don’t edit it here. In the app folder, run `node alat/buat_demo.js <this folder>/public/bangkit`. It uses a made-up player and never reads the app’s `data` folder. The text is in `src/content/bangkit.ts` and the frame in `src/components/bangkit.tsx`. Keep the food photo credits shown in the demo (CC BY-SA).
- **Bangkit on the phone.** `public/bangkit-hp/` is the installable app itself, generated with `node alat/buat_hp.js <this folder>/public/bangkit-hp` in the app folder. It holds no data: each phone keeps its own. No page links to it, and it asks search engines not to index it.
- **Images.** Put real experiment figures in `public/experiments/` and add them to the project’s `figures` with pixel dimensions and both captions. The first figure also appears on the homepage.
- **CV.** Replace `public/documents/muhammad-radithia-fatir-cv.pdf` with a privacy-reviewed PDF or change `profile.cv`. The current copy redacts the phone number from the submitted CV.
- **Style.** Fonts, layout, motion, colors, and responsive rules are in `src/app/site.css`. Schibsted Grotesk is served locally. Its license is in `public/fonts/`.
- **Sky and themes.** `src/components/sky.tsx` draws the homepage sky live from the scroll position: sunrise to sunset in the light theme, river to the moon in the dark theme. It holds still for visitors who prefer reduced motion. The theme follows the system until the visitor uses the header button, then it is remembered.
- **Storm.** In the dark theme `src/components/storm.ts` draws rain and lightning around each 3D model, and the lightning lights the model. There is one double flash every seven seconds, and reduced motion turns the animation off.
- **Cat.** `src/components/cat.tsx` animates the cat in the hero from `cat-body.png` and `cat-head.png`; the tail and eyes are drawn live.
- **Pixel art.** `public/art/ground-*.png` (riverbank by day, dusk, and night, and the moon), `boat.png`, and the `stage-*.png` backdrops are drawn at one art pixel per image pixel and scaled by `--px` in `site.css`. `public/fonts/handjet.woff2` is modified so its zero has no slash and cannot be misread as an 8.
- **3D models.** The dumbbell, cat, chili, bottle, leaf, spotted leaf (`sick`), and script letters are generated with three.js in `src/components/models.ts`, rendered small, then turned into sprites by a shader. Each project picks one with `model`. The matching PNG in `public/art/` shows while the model loads or when WebGL is unavailable; `sprite-*.png` are the signs in the hero.
- **Chili project.** Weekly prices for the interactive chart are in `src/content/chili-prices.json`. Result, pattern, and forecast numbers are in `src/components/chili.tsx`.

## Evidence and availability

The competition case studies are based on three notebooks that are not published on this website. Images in the articles were extracted from their original outputs.

Gelar Rasa’s 0.9236 is a reported public leaderboard score. DateraQuest’s selected 0.7644 is a later public Macro F1 recorded in its notebook. Earlier observations from the brief are listed separately. The INFEST notebook contains implemented training and evaluation code and visual inspections. Its introductory ResNet18 description differs from the actual model configurations. A cropped leaderboard image lacked enough context to establish a final result.

## Validate and deploy

```sh
npm run lint
npm run typecheck
npm run build
```

The build produces `out/`, including localized routes, page-specific Open Graph metadata, robots.txt, and sitemap.xml. To inspect the built files locally, run `python3 -m http.server 3000 --directory out`. Serve directory index files so deep links and reloads resolve correctly.

For Vercel, import the source directory, select Next.js, set `NEXT_PUBLIC_SITE_URL` to the production origin (without a trailing slash), and deploy. For a static host, set the same build-time variable, run `npm ci && npm run build`, and upload the contents of `out/`. Rebuild after changing the domain, content, or assets. The default origin is https://radithia.netlify.app. `netlify.toml` holds the Netlify build settings.

The site needs no database, authentication code, analytics, or private environment variables.
