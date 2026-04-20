# Crossy Road MP

A mobile-first multiplayer Crossy Road clone built with **Phaser.js 3**, **Firebase Realtime Database**, and **Vite**.

Hop with a friend using a 4-character room code. Both players share the same procedurally generated map (via a shared seed) and race for the highest score.

---

## Features

- **Multiplayer** — create or join a room with a 4-char code; up to 2 players per room
- **Shared map** — both players get the exact same lane layout via a shared PRNG seed
- **Pixel art** — all sprites drawn programmatically with Phaser Graphics (no external image assets)
- **Isometric voxel style** — oblique camera perspective with top + front face on all objects
- **Hazards** — cars, logs (rideable), trains with signal warnings, eagle (idle death)
- **5 chicken colors** — white, yellow, red, blue, green; pick before each game
- **Player initials** — 3-char badge shown above your chicken during gameplay
- **Sound effects** — all generated via Web Audio API (hop, splash, car hit, train horn, eagle screech, signal ding)
- **PWA-ready** — manifest for Add to Home Screen on mobile

---

## Tech Stack

| Layer | Technology |
|---|---|
| Game engine | Phaser.js 3 |
| Build tool | Vite |
| Multiplayer | Firebase Realtime Database |
| Font | Press Start 2P (Google Fonts) |
| Hosting | Vercel (not yet deployed) |

---

## Getting Started

### 1. Clone & install

```bash
git clone https://github.com/krishmurjani/crossy-road-mp.git
cd crossy-road-mp
npm install
```

### 2. Firebase setup

Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com), enable **Realtime Database**, then copy your config keys:

```bash
cp .env.example .env
# Fill in your VITE_FIREBASE_* values in .env
```

### 3. Run locally

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. Use **Solo Play** on the main menu to test without Firebase credentials.

To test multiplayer on the same machine, open two browser tabs, create a room in one, and join with the code in the other.

### 4. Test on mobile

The dev server is exposed on your local network (`--host` flag is set in `vite.config.js`). Find your LAN IP from the terminal output and open it on your phone.

---

## Project Structure

```
src/
  main.js               # Phaser game init & config
  scenes/
    Boot.js             # Entry point → Preload
    Preload.js          # Sprite generation
    MainMenu.js         # Main menu (Create / Join / Solo)
    Lobby.js            # Color picker, initials, room flow
    Game.js             # Core game loop
    GameOver.js         # Score display & winner
  game/
    MapGenerator.js     # Seeded PRNG lane generator
    Player.js           # Local player movement & animations
    Opponent.js         # Remote player ghost rendering
    Hazards.js          # Cars, logs, trains, eagle
    Controls.js         # Touch input (tap/swipe)
  firebase/
    client.js           # Lazy Firebase init
    room.js             # Room CRUD & real-time sync
  assets/
    sprites.js          # All pixel art via Phaser Graphics
    sounds.js           # All SFX via Web Audio API
  ui/
    HUD.js              # Score display
    ColorPicker.js      # Chicken color selector
```

---

## Environment Variables

See `.env.example` for the full list. All variables must be prefixed with `VITE_` to be available in the browser build.

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_DATABASE_URL
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

---

## Roadmap

- [ ] Shadows under all objects (cars, logs, trees)
- [ ] Animated water (scrolling river)
- [ ] Feather death particles
- [ ] Score pop animation on increment
- [ ] Main menu overlaid on live game world
- [ ] Idle chicken bob animation
- [ ] Vercel deployment
