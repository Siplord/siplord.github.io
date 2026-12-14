<div align="center">

<img src="assets/icons/icon-192.png" alt="fed monster logo" width="96" height="96">

# fed monster

**A lightweight music player website for streaming fed monster's tracks, hosted on GitHub Pages.**

[![Listen now](https://img.shields.io/badge/listen-siplord.github.io-000000?style=for-the-badge&logo=github)](https://siplord.github.io)

[![Website](https://img.shields.io/website?url=https%3A%2F%2Fsiplord.github.io&label=site)](https://siplord.github.io)
[![Last commit](https://img.shields.io/github/last-commit/Siplord/siplord.github.io)](https://github.com/Siplord/siplord.github.io/commits/main)
![No build step](https://img.shields.io/badge/build-none%20needed-brightgreen)

</div>

---

## Contents

- [Features](#features)
- [How it works](#how-it-works)
- [Adding a song](#adding-a-song)
- [Running it locally](#running-it-locally)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)

## Features

- 🎵 **Instant playback**: click any track and it plays. There are no accounts and no tracking.
- 🔎 **Search** the whole catalogue as you type.
- ⭐ **Favorites** section pinned above the full song list.
- 🔁 **Repeat** the current song, or let it roll on to the next one.
- ⌨️ **Keyboard friendly**: <kbd>Space</kbd> plays and pauses, and every control can be reached with <kbd>Tab</kbd>.
- 📱 **Installable** as an app on your phone or desktop (it's a PWA), with offline caching of the player itself.
- ⚡ **Fast and simple**: plain HTML, CSS and JavaScript, with no frameworks and no build step.

## How it works

The site is fully static and hosted free on **GitHub Pages**. There is no server and no database.

```mermaid
flowchart LR
    A[music/*.mp3] -->|update-songs.ps1| B[songs.json]
    B --> C[index.html + main.js]
    D[assets/json/favorites.json] --> C
    C -->|git push| E[GitHub Pages]
    E --> F[Listener's browser]
```

1. Audio files live in [`music/`](music).
2. [`update-songs.ps1`](update-songs.ps1) scans that folder and writes [`songs.json`](songs.json) with each track's name, size and duration.
3. When the page loads, [`assets/js/main.js`](assets/js/main.js) fetches `songs.json` and `favorites.json` and builds the playlist.
4. Pushing to `main` publishes the site automatically.

## Adding a song

1. Drop the audio file into the `music/` folder. The file name, minus its extension, becomes the song title.

   Supported formats: `mp3` · `wav` · `ogg` · `flac` · `m4a` · `aac`

2. Rebuild the song list:

   ```powershell
   powershell -ExecutionPolicy Bypass -File update-songs.ps1
   ```

3. *(Optional)* Add the file name to [`assets/json/favorites.json`](assets/json/favorites.json) to feature it:

   ```json
   [
       "Called Lacing.mp3"
   ]
   ```

4. Commit and push:

   ```bash
   git add .
   git commit -m "Add song: My New Track"
   git push
   ```

The live site updates within a minute or two.

> [!TIP]
> Use **MP3**. It plays in every browser and keeps files small. WAV files are often 10× larger.

> [!WARNING]
> GitHub rejects any single file over **100 MB**, and recommends keeping the whole repository under 1 GB.

## Running it locally

The player loads `songs.json` with `fetch`, so opening `index.html` straight from disk won't work. Serve the folder instead:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Project structure

<details>
<summary>Click to expand</summary>

```text
.
├── index.html            # The page
├── songs.json            # Generated track list (don't edit by hand)
├── update-songs.ps1      # Rebuilds songs.json from music/
├── music/                # The audio files
├── assets/
│   ├── css/              # Styles (+ Font Awesome icons)
│   ├── js/
│   │   ├── main.js       # Player logic
│   │   └── serviceworker.js
│   ├── json/
│   │   └── favorites.json
│   ├── icons/            # Favicon and app icons
│   └── webfonts/
├── sw.js                 # Service worker (offline caching)
├── manifest.json         # PWA settings (name, icons, colours)
├── robots.txt / sitemap.xml
└── .nojekyll             # Tells GitHub Pages to serve files as-is
```

</details>

## Troubleshooting

| Problem | Fix |
| --- | --- |
| A new song doesn't show up | Make sure you ran `update-songs.ps1` and committed the updated `songs.json`. |
| Duration shows `unknown` | Windows couldn't read the file's length. Re-export the file as a standard MP3. |
| Changes to CSS/JS don't appear | The service worker is serving a cached copy. Bump `CACHE_NAME` in [`sw.js`](sw.js) (e.g. `v1` → `v2`) or hard-refresh with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd>. |
| Site shows a 404 | Check **Settings → Pages** on GitHub and confirm it's deploying from the `main` branch. |

---

<div align="center">
<sub>Made in Melbourne 🇦🇺 · All music © fed monster</sub>
</div>
