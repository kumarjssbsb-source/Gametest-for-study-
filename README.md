# Itihas Arena v2 — Mission 2027 (Game Director Edition)

Pure client-side, mobile-first **16:9 landscape** tactical educational web game built for **Bihar Board & Exam Mastery** (`Gametest-for-study-`). Zero backend, zero paid APIs, 60 FPS GPU-composited animations, 3-layer Web Audio mixer, and offline `localStorage` persistence with JSON backup.

## Folder Structure
```text
Gametest-for-study-/
├── index.html
├── style.css
├── data.js
├── characters.js
├── audio.js
├── game.js
├── README.md
└── assets/
    ├── chars/          # Place your 10 512x512px portraits here (.webp.png)
    │   ├── aarav.webp.png
    │   ├── kavya.webp.png
    │   ├── sutra.webp.png
    │   ├── itihas.webp.png
    │   ├── veer.webp.png
    │   ├── niti.webp.png
    │   ├── shabd.webp.png
    │   ├── kala.webp.png
    │   ├── tark.webp.png
    │   └── maharathi.webp.png
    └── audio/          # Optional custom MP3 clips (enable Hybrid MP3 in Settings)
```

> Missing character images automatically render a clean glowing initial badge (never a broken image icon).

## Mobile-Friendly GitHub Upload Steps (Android Brave / Chrome)
1. Download aur extract karo **`itihas-arena-v2.zip`** (phone ke Files app me).
2. Browser me apna GitHub repo **`Gametest-for-study-`** open karo (Desktop site ON rakhna easy rahega).
3. Top-right **`Add file → Upload files`** tap karo.
4. Extracted root files (`index.html`, `style.css`, `data.js`, `characters.js`, `audio.js`, `game.js`, `README.md`) select karke upload karo.
5. Niche commit message likho (e.g., `Deploy Itihas Arena v2`) aur **`Commit changes`** dabao.
6. Character portraits ke liye `assets/chars/` folder me exact lowercase `.webp.png` files upload karo.
7. **GitHub Pages** check: Repo **`Settings → Pages → Branch: main / (root)`** active rakho — 1–2 minute me game live ho jayega.

## Adding Future Subject Packs (Physics / Chemistry / Math / Bio / English / Hindi)
`data.js` exposes `window.ITIHAS_DATA.registerSubjectPack(packObject)` so new subjects can be plugged in cleanly without modifying `game.js`.
