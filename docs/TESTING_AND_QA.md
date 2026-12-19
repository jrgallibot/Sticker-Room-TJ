# TJ Sticktopia — Testing & QA Documentation

## 1. Automated Tests (`npm test`)

Run all unit and store integration tests via Vitest:

```bash
npm test
```

### Covered Suites
- **`src/test/engines.test.ts`**:
  - Sticker Fusion Rules Engine (order-independent exact recipes, tag-based rule fallback, self-fusion guard).
  - Undo/Redo History Manager (`pushHistory`, `undoHistory`, `redoHistory`).
  - Multi-Touch Gesture & Coordinate Math (`distanceBetween`, `angleBetweenDeg`, `snapValue`, `clientToRoomCoords`).
  - Endless Daily Challenge deterministic date-seeded generator.
- **`src/test/store.test.ts`**:
  - End-to-end Zustand gameplay loop: Room creation, placing stickers, Undo/Redo, multi-selection, grouping, copy/paste, lock protection against deletion, and Fusion Lab discovery + star reward accounting.

---

## 2. Cross-Platform Manual QA Matrix

| Platform / Browser | Core Drag & Drop | Two-Finger Zoom & Rotate | Drawing Studio (Stylus/Touch) | Offline Recovery (IDB) | PNG/JPEG Export |
| --- | --- | --- | --- | --- | --- |
| Desktop Chrome | Verify mouse drag, corner resize, top rotate handle, keyboard shortcuts | Verify `Ctrl+Wheel` zoom & toolbar zoom | Verify mouse drawing, flood fill, shapes, die-cut outline | Refresh mid-edit & confirm room restored | Verify PNG & JPEG downloads |
| Desktop Edge / Firefox | Verify drag, flip, layers drawer | Verify zoom & pan | Verify multi-layer toggle | Verify auto-save indicator | Verify export |
| iPhone Safari (iOS) | Verify single-finger drag with zero page scroll (`touch-action: none`) | Verify two-finger pinch resize & rotate | Verify finger drawing without viewport bounce | Enable Airplane Mode, edit, reload | Verify Share Sheet / Download |
| iPad Safari + Apple Pencil | Verify Apple Pencil tap, drag, handles | Verify multi-touch gestures | Verify pressure-sensitive brush thickness (`e.pressure`) | Verify PWA Add to Home Screen | Verify HiDPI export |
| Android Chrome (Phone & Tablet) | Verify touch drag & bottom sticker tray scroll | Verify pinch-to-zoom & rotate | Verify touch & stylus input | Verify PWA Install banner & offline mode | Verify Web Share API |

---

## 3. Child-Safety & Accessibility Verification

- [ ] No public chat, no external links accessible to children, no ads, no loot boxes.
- [ ] Parental Controls PIN lock (`Settings → Lock Parental Controls with PIN`, default `1234`) gates Export, Web Share, and Image Import toggles.
- [ ] Toggle **Reduced Motion** in Settings and verify all living animations pause immediately.
- [ ] Toggle **High Contrast Text** in Settings and verify crisp readability.
- [ ] Toggle **Sound Effects / Volume** and verify immediate mute/gain update.
