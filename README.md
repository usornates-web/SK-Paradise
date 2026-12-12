# SK Paradise — Interactive 3D Walkthrough

A browser-based, walkable 3D concept model of the SK Paradise restaurant,
built from the supplied reference photographs and hand-drawn layout plans.
Everything in the scene is procedural Three.js geometry — no external model
files — so the whole experience runs from a single static build.

The building follows the plan dimensions: **45 ft × 60 ft**
(13.72 m × 18.29 m), with a 10 ft front strip for the entrance, bakery, and
tea stall, a 12 ft labour rest strip across the back, the kitchen on the
east side, and the cash counter and hand-wash alcove on the west wall.

> This is an unofficial, reference-based concept model. Layout dimensions
> come from the supplied drawings, while elevations and furnishing details
> not shown in the references are interpreted from the photographs. See
> `asset-brief.md` for what the references do and do not show.

## Run it

```bash
npm install
npm run dev      # dev server — open the printed local URL
npm run build    # production build into dist/
npm run preview  # serve the production build
npm test         # navigation/collision unit tests
```

To use the fixed port from earlier sessions:

```bash
npx vite --host 127.0.0.1 --port 4187 --strictPort
# http://127.0.0.1:4187/
```

Open the page in any modern desktop or mobile browser. No build step is
needed to view the result if you serve `dist/` statically.

## What you can do

- **Ten Explore destinations**, in this order: Restaurant Exterior,
  Welcome Entrance, Bakery, Tea Stall, Cash Counter, Waiting Area,
  Store Room, Hand Wash Area, Dining Area, and Kitchen. Jump between them
  from the left-hand **EXPLORE THE SPACE** panel, the bottom bar on phones,
  keys `1`–`9` and `0`, or the minimap. (Waiting Area and Store Room are
  Explore destinations but are not stops on the guided tour.)
- **Orbit exterior** — drag to orbit around the facade, scroll/pinch to zoom.
- **Look around inside** — at interior destinations, drag to look and
  scroll to zoom the field of view. The Dining Area camera sits at the
  centre of the dining sets and supports a 360° orbit around that central
  point.
- **Guided tour** — a continuous camera path along the whole route:
  exterior → entrance → bakery → tea stall → entrance doors → cash counter
  → through the hand-wash door and inside the Hand Wash Area → out the
  same door → Dining Area, where it performs a slow **25-second 360° spin**
  in place at the centre → east aisle → through the kitchen mid-door →
  inside the Kitchen. Waiting Area and Store Room are not tour stops.
  Clicking a destination, pressing a key, or starting to walk interrupts
  the tour cleanly.
- **Walk inside** — first-person walking at eye height with collision
  against counters, walls, and furniture:
  - Desktop: `W A S D` / arrow keys to move, `Shift` to move faster, drag
    to look (pointer lock on click), `Esc` to exit.
  - Touch: virtual joystick to move, drag to look.
- **Move objects** — the Move objects toolbar button enables an editor:
  click a movable item (dining sets, counter furniture, people, the corner
  sofa, wall photo frames, and more) and drag it to a new position.
  Seated diners move with their dining set, photo frames keep their
  hanging height, and moved positions are reflected in GLB exports.
- **Lighting presets** — cycle Golden hour / Daylight / Evening glow with
  the sun button (top right). The sky, sun, fog, exposure, and interior
  glow all follow the preset.
- **Download the model** — exports the restaurant + landscape geometry
  (including any objects repositioned with the move editor; no UI, sky,
  lights, cameras, or the selection helper) as a binary glTF (`.glb`, named
  `sk-paradise-walkthrough.glb`), ready to open in Blender or any glTF
  viewer. The cube toolbar button downloads the same model as `.usdz` for
  iPad (AR Quick Look / Reality Composer); see `IPAD-IMPORT.md`. A
  packaged copy of the built site for transfer to iPad is generated as
  `sk-paradise-ipad.zip` next to this README.
- **Fullscreen** and a help dialog (`?`) round out the chrome.
- **Reduced motion** — users with `prefers-reduced-motion` get instant
  destination cuts and an instant tour instead of animated transitions.

URL parameters: `?view=<stop-id>` (e.g. `?view=dining`, `?view=handwash`),
`?light=evening`, `?mode=walk`.

## Scene details worth knowing

- The green-and-cream dining hall treatment (wallpaper over green wainscot
  with a gold border and LED light line) continues into the hand-wash
  alcove, whose mirror has a bright reflective texture, a light border,
  and twin basins below.
- The interior floor is a plain matte cream mat throughout.
- The storefront nameboard is redrawn procedurally to match the reference
  artwork (chef hat over the gold SK monogram, PARADISE over its gold
  underline, and the cloche over RESTAURANT).
- Doors are modelled closed; dedicated boards mark the Hand Wash door,
  STAFF ONLY kitchen door, KITCHEN header, and STORE ROOM door.

## Tech notes

- Three.js 0.180 via Vite; one module per concern under `src/`:
  - `src/scene/layout.js` — dimensions, stops, tour keys, colliders.
  - `src/scene/materials.js` — procedural canvas textures (signage, mirror,
    food frames, cream floor mat) and the material library.
  - `src/scene/restaurant.js` / `furniture.js` / `landscape.js` / `sky.js` —
    the built environment.
  - `src/navigation.js` + `src/navigationMath.js` — camera modes (orbit /
    view / walk / transition / tour) and circle-vs-AABB collision with
    sub-stepping so fast input can't tunnel through counters.
  - `src/editor.js` — click-to-select / drag-to-move object editor.
  - `src/main.js` — renderer, bloom post-processing, lighting presets,
    minimap, UI wiring. `src/exporter.js` — GLB export.
- The navigation test suite (`tests/navigation.test.js`) covers entrance
  clearance, wall sliding, anti-tunnelling, destination clearance, guided
  route clearance, and floor-height zones. Run it with `npm test`.

## Known limits

- The model is a single-storey pavilion interpretation: rear elevation and
  roof construction are not visible in the references.
- Signage lettering is redrawn procedurally to match the references; it is
  not a scan of the real signs.
- In the guided tour the camera passes through the hand-wash and kitchen
  doorway openings, whose leaves are modelled closed.
- The GLB export is unoptimized (no meshing/texture compression), hence its
  size — decimate or compress in your tool of choice if needed.
"# SK-Paradise" 
