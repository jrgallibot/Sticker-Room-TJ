# TJ Sticktopia (STICKER ROOM)

**Design. Stick. Decorate.** — *A cozy isometric sticker-decoration leveling game.*

TJ Sticktopia is a child-safe (ages 6+), offline-first, cross-platform kawaii isometric decoration game. Progress level by level through unique miniature worlds — **Houses, Playgrounds, Shops, Cities, Outdoor Scenes, and Fantasy Worlds** — deciding for yourself where to place every decoration onto crisp, static isometric walls and floors using pastel-blue sticker tweezers.

---

## Core Features

- **Sticker Life Style Leveling Gameplay**: Focused entirely on crisp isometric sticker-room decoration. Every room starts **100% clean** with zero cluttered gray shadows — peel each 3D isometric decoration from the peach sticker-sheet tray with pastel-blue tweezers and place it onto its **exact curated spot**. Dropping an item in the wrong spot rejects it back to the tray; bringing it over its true spot reveals a soft matching shadow and snaps it cleanly into place (with an optional bottom-right magnifying-glass Hint button if ever needed).
- **True 3D Isometric Furniture & Wall Accuracy**: Handcrafted 3D isometric furniture (`isoSvg.ts`) aligned to the exact `±22.98°` room axes (`scaleX: 1` flush against the Left Wall, `scaleX: -1` flush against the Right Wall), foot-anchored floor coordinates, automatic painter's-algorithm depth sorting & tabletop layering, and strict wall-polygon clipping.
- **Crisp, Static Display**: Zero distracting moving, bouncing, or wiggling sticker animations — every placed sticker stays clean and still.
- **Difficulty-Scaled Countdown Timer**: Every level includes a live countdown timer scaled to both difficulty and sticker count (generous on Easy, progressively brisker across Medium, Hard, and Master), with Pause/Resume, color-coded urgency warnings, remaining-time badges on victory, and an encouraging Time's Up retry modal.
- **Brand-New World in Every Level**:
  - **15 Handcrafted Campaign Worlds** (Levels 1–15) — each with a unique isometric architectural diorama and **18 to 26 layered decorations**.
  - **Endless Multi-World Mode** (Level 16 → ∞) — deterministic procedural worlds cycling across houses, playgrounds, cities, shops, outdoor scenes, and fantasy rooms with **20 to 26 decorations** per level.
- **Diverse Isometric Diorama Architectures**:
  - **🏠 Houses**: Pastel Dream Bedroom, Bubble Bath Spa House, Sunlit Home Kitchen, Japanese Zen Tea House.
  - **🛝 Playgrounds**: Sunny Park Playground (open sky, white picket fence, hedges, striped lawn, sand play-pit & stepping stones).
  - **🏙️ Cities**: Mini Toy City Street (pastel apartment/boutique facades, striped storefront awning, tiled sidewalk, asphalt street, crosswalk & road markings).
  - **🏪 Shops & Studios**: Sweet Bakery & Café, Blooming Florist Shop, Vinyl & Music Studio, Toy & Arcade Boutique, Vintage Bookshop & Study.
  - **🏖️ Outdoor & ✨ Fantasy**: Seaside Boardwalk Pier, Winter Snow Village Lodge, Starlight Space Station, Royal Castle Grand Plaza.
- **94 Original Kawaii Die-Cut SVG Decorations**: Handcrafted vector art with crisp white vinyl die-cut borders across playground rides, city vehicles & street props, shop counters & café machines, kitchen appliances, cozy house furniture, wall decor, nature, sweets, and adorable characters.
- **Tactile Sticker-Sheet Experience**:
  - Pastel-blue **Sticker Tweezers** hold lifted stickers at 1:1 room scale while dragging, dynamically tilting onto walls.
  - Warm peach **Sticker-Sheet Tray** with a perched `placed/total` counter pill and authentic **peeled-paper silhouette imprints** left behind while dragging.
  - Smooth spring animations, tap reactions, and synthesized Web Audio cozy music & sound effects (peel, sweet-spot chime, snap, celebration).
- **World Map with Live Isometric Previews**: Filter levels by category (`House`, `Playground`, `Shop`, `City`, `Outdoor`, `Fantasy`) and admire live miniature isometric dioramas of every completed world with all placed decorations inside.
- **Multi-Player Profiles & Offline-First PWA**: Local player name login & session switching, 1–3 star level ratings, IndexedDB persistence, Service Worker offline support, child-safe defaults (no ads, no chat), and optional Supabase sync.

---

## Campaign Worlds (Levels 1–15 + Endless ∞)

| Level | World Title | Category | Decorations | Difficulty |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Pastel Dream Bedroom | 🏠 House | 12 | Easy |
| 2 | Sunny Park Playground | 🛝 Playground | 14 | Easy |
| 3 | Sweet Bakery & Café | 🏪 Shop | 15 | Easy |
| 4 | Mini Toy City Street | 🏙️ City | 16 | Medium |
| 5 | Bubble Bath Spa House | 🏠 House | 14 | Medium |
| 6 | Sunlit Home Kitchen | 🏠 House | 16 | Medium |
| 7 | Blooming Florist Shop | 🏪 Shop | 16 | Medium |
| 8 | Vinyl & Music Studio | 🏪 Shop | 16 | Hard |
| 9 | Seaside Boardwalk Pier | 🏖️ Outdoor | 17 | Hard |
| 10 | Japanese Zen Tea House | 🏠 House | 17 | Hard |
| 11 | Toy & Arcade Boutique | 🏪 Shop | 18 | Hard |
| 12 | Starlight Space Station | ✨ Fantasy | 18 | Master |
| 13 | Vintage Bookshop & Study | 🏪 Shop | 19 | Master |
| 14 | Winter Snow Village Lodge | 🏖️ Outdoor | 20 | Master |
| 15 | Royal Castle Grand Plaza | ✨ Fantasy | 22 | Master |
| 16+ | Endless Multi-World Mode | ∞ All Worlds | 15–20 | Hard / Master |

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Available Scripts

- `npm run dev` — Start Vite development server (LAN-accessible via `--host`)
- `npm run typecheck` — Run strict TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run automated Vitest test suite (level progression, wall-bounds accuracy, gesture math, store flows)
- `npm run build` — Run TypeScript project build (`tsc -b`) and production Vite bundle
- `npm run preview` — Preview the production build locally
- `npm run apk:sync` — Build web bundle and sync with Capacitor Android project
- `npm run apk:build` — Build native Android APK via `scripts/build-apk.ps1`

---

## Installing on Android & iOS

### 1. Android Direct APK Install
- Pre-built APK: `TJ-Sticktopia.apk` (and `public/downloads/tj-sticktopia.apk` for LAN QR download).
- Rebuild after code changes:
  ```powershell
  npm run apk:build
  ```
- To install over Wi-Fi, run `npm run dev`, open the printed Network URL, and scan the **Direct Android APK** QR code on the Front Page.

### 2. iPhone & iPad (iOS Safari Home Screen Install)
1. Open the app URL in **Safari** on iPhone or iPad.
2. Tap **Share** (`⎋`) → **Add to Home Screen** (`＋`) → **Add**.
3. Launches full-screen offline with safe-area notch support and cozy touch dragging.

### 3. Native Android Studio & Xcode (Capacitor)
```bash
npm run build
npx cap sync
npx cap open android
npx cap open ios
```

---

## Optional Backend Setup (Supabase Cloud Sync)

TJ Sticktopia works 100% offline out of the box using IndexedDB. To enable optional cloud sync:

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and configure:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Run `supabase/migrations/001_initial_schema.sql` and `supabase/seed.sql` in the Supabase SQL Editor.

---

## Project Structure

```text
src/
  app/                 # Root App shell, focused leveling screen router & global toasts
  assets/
    stickers/          # 94 original kawaii SVG stickers (coreStickers, worldStickers, fusionStickers)
    themes/            # Isometric world theme palettes & architectural defaults
  components/          # IsometricRoomBackdrop, RoomViewport, StickerRenderer, StickerSilhouette, StickerTweezers, SticktopiaLogo
  database/            # IndexedDB offline persistence layer (idb)
  engine/
    gestures/          # Pointer & touch coordinate math and distance helpers
    levels/            # Multi-world campaign (Lv.1–15) & Endless (Lv.16+) level engine
    room/              # Isometric wall/floor projection, parametric coordinates & wall-bounds clamping
  features/
    home/              # FrontPageInstall, Splash/Onboarding, PlayerLogin, HomeDashboard, Profile & Settings
    level-play/        # LevelPlayScreen (tweezers, prediction placement, hints) & LevelMapScreen (diorama gallery)
  integrations/        # Optional Supabase client
  services/            # Synthesized Web Audio API music & SFX engine
  stores/              # Zustand state store with auto-save & multi-player sessions
  styles/              # Kawaii design system, warm studio canvas, sticker-sheet tray & die-cut shadows
  test/                # Vitest unit & integration tests
  types/               # Strict TypeScript domain models
supabase/
  migrations/          # PostgreSQL schema & RLS policies
  seed.sql             # Initial seed data
```
