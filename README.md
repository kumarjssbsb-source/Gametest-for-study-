# Itihas Arena v2 (Modular)

Indian History **Battle Royale (BR)**, **Clash Squad (CS)**, and **Training Ground** mobile-first quiz game with **Auto Word-by-Word Voice Drama Sync** and built-in **Copyright-Free Synth BGM** (auto-ducks during voice).

## Folder Structure
- `index.html` — Clean HTML structure (Lobby, BR/CS Battle HUD, Training Ground, Modals)
- `style.css` — All styles, dark mode tokens, 16:9 responsive layout, GPU-friendly animations
- `data.js` — 24 Bharat History questions/notes + zones, shop items, ranks & timer config
- `audio.js` — SFX tones, copyright-free BGM loop (auto-ducking), and Word-by-Word Voice Drama engine
- `game.js` — BR/CS combat engine, Training Ground drill, safe `localStorage`, Notes Vault & Event Delegation

## How to Upload to GitHub Pages
1. Extract this `.zip` file on your phone/PC.
2. Open your GitHub repository -> **Add file** -> **Upload files**.
3. Upload all extracted files (`index.html`, `style.css`, `data.js`, `audio.js`, `game.js`, `README.md`) into the root folder and **Commit changes**.
4. In **Settings -> Pages**, keep **Source: Deploy from a branch**, **Branch: main**, **Folder: / (root)**.
