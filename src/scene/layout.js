// All dimensions are metres, from the hand-drawn plan: 45 ft × 60 ft plot,
// 10 ft front strip (door / bakery / tea stall), labour rest area across the
// back, kitchen on the right, cash counter + hand wash on the left wall.
export const WIDTH = 13.72; // 45 ft
export const DEPTH = 18.29; // 60 ft
export const FRONT_Z = 9.14;
export const BACK_Z = -9.14;
export const FRONT_STRIP_Z = 6.09; // north edge of the 10 ft front strip
export const LABOUR_Z = -5.48; // south edge of the 12 ft labour strip
export const KITCHEN_X = 3.65; // kitchen partition (moved east 2 m total: narrower kitchen, wider dining hall)
export const EYE_HEIGHT = 1.65;
export const FLOOR_Y = 0;
export const EXTERIOR_Y = -0.18;
export const PLAYER_RADIUS = 0.28;

const box = (minX, maxX, minZ, maxZ, label) => ({ minX, maxX, minZ, maxZ, label });

// Ten smaller dining sets in the hall, west of the kitchen partition and
// clear of the hand-wash alcove (west wall) and store room (north-east):
// a back row of three, a middle row of four, and a front row of three,
// staggered so the central aisles stay walkable.
export const DINING_TABLES = [
  { x: -4.3, z: -4.1 }, { x: -1.6, z: -4.1 }, { x: 1.1, z: -4.1 },
  { x: -5.15, z: -2.05 }, { x: -2.5, z: -2.05 }, { x: 0.15, z: -2.05 }, { x: 2.4, z: -2.05 },
  { x: -3.9, z: -0.1 }, { x: -1.2, z: -0.1 }, { x: 1.5, z: -0.1 },
];

export const COLLIDERS = [
  box(-7.05, -6.67, -9.35, 9.35, 'left wall'),
  box(6.67, 7.05, -9.35, 9.35, 'right wall'),
  box(-7.05, 7.05, -9.35, -8.95, 'back wall'),
  ...[-6.86, -3.43, 3.43, 6.86].map((x) => box(x - .19, x + .19, 8.95, 9.35, 'front column')),
  box(-6.86, -3.4, -5.56, -5.4, 'labour wall'),
  box(-2.6, 6.86, -5.56, -5.4, 'labour wall'),
  box(-3.42, -2.58, -5.56, -5.4, 'labour door'),
  box(3.57, 3.73, -5.48, -1.9, 'kitchen wall'),
  box(3.57, 3.73, -1.0, 0.0, 'kitchen wall'),
  box(3.57, 3.73, -1.92, -0.98, 'kitchen door'),
  box(3.57, 3.73, 1.6, 4.3, 'kitchen wall'),
  box(3.57, 3.73, 4.28, 5.32, 'kitchen door'),
  box(3.57, 3.73, 0.0, 1.6, 'kitchen door'),
  box(-6.63, -6.47, 2.78, 6.12, 'cash logo wall'),
  box(-5.8, -4.9, 2.9, 6.0, 'cash counter'),
  box(-6.47, -4.9, 2.82, 2.92, 'cash glass north'),
  box(-6.47, -5.95, 5.98, 6.08, 'cash glass'),
  box(-5.97, -4.98, 5.95, 6.11, 'cash glass door'),
  box(-6.67, -5.2, 0.86, 0.94, 'hand wash wall'),
  box(-6.67, -5.2, 0.9, 1.55, 'hand wash counter'),
  box(-5.24, -5.16, 0.9, 1.9, 'hand wash wall'),
  box(-5.24, -5.16, 2.45, 2.9, 'hand wash wall'),
  box(-5.24, -5.16, 1.88, 2.47, 'hand wash door'),
  box(-6.67, -5.2, 2.83, 2.91, 'hand wash wall'),
  box(1.45, 3.65, 6.0, 6.09, 'store room'),
  box(3.51, 3.65, 3.3, 5.3, 'store room'),
  box(1.41, 1.49, 3.3, 6.09, 'store room'),
  box(1.45, 2.2, 3.26, 3.34, 'store room'),
  box(3.51, 3.65, 5.9, 6.09, 'store room'),
  box(2.2, 3.54, 3.22, 3.38, 'store door'),
  box(-1.41, 3.55, 6.28, 6.82, 'bakery shelves'),
  box(-1.41, 3.55, 7.36, 8.44, 'bakery counter'),
  box(3.65, 5.45, 6.24, 6.36, 'tea back wall'),
  box(5.45, 6.45, 6.24, 6.36, 'tea kitchen door'),
  box(6.45, 6.55, 6.24, 6.36, 'tea back wall'),
  box(3.79, 6.41, 6.36, 7.0, 'tea equipment'),
  box(3.66, 3.78, 6.09, 7.3, 'bakery tea partition'),
  box(3.66, 3.78, 7.28, 8.02, 'bakery tea door'),
  box(3.9, 6.3, 7.2, 8.1, 'tea counter'),
  box(5.85, 6.6, -4.2, 2.2, 'kitchen range'),
  box(3.85, 5.35, -2.7, -1.3, 'kitchen prep'),
  box(5.6, 6.6, 3.4, 5.9, 'kitchen sink'),
  box(-6.5, -1.3, -9.1, -8.0, 'labour beds'),
  box(2.9, 5.45, -9.1, -8.35, 'labour lockers'),
  box(-3.9, 1.5, -6.45, -5.45, 'buffet'),
  ...DINING_TABLES.map(({ x, z }, i) => box(x - .8, x + .8, z - .85, z + .85, `dining set ${i + 1}`)),
  box(-6.76, -6.24, 8.69, 9.18, 'entrance planter'),
  box(6.0, 6.62, 8.5, 9.12, 'tea planter'),
  box(-1.9, -1.4, 8.45, 8.95, 'bakery planter'),
  box(3.54, 4.04, 8.45, 8.95, 'bakery planter'),
  ...[[-6.0, 7.3], [-5.15, 7.3], [-5.55, 8.35]].map(([x, z]) => box(x - .8, x + .8, z - .5, z + .5, 'cafe table')),
  box(1.65, 2.7, 6.02, 6.16, 'strip wall'),
  box(3.35, 3.75, 8.0, 8.3, 'bakery tea wall'),
  box(1.48, 1.86, 3.8, 5.6, 'store shelves'),
  box(2.7, 2.92, 6.02, 6.16, 'tea wall'),
  box(3.72, 3.9, 6.02, 6.16, 'tea wall'),
];

export const STOPS = [
  {
    id: 'exterior', number: '01', label: 'Restaurant Exterior',
    title: 'A warm welcome awaits.', subtitle: 'Explore the facade, then step into Paradise.',
    position: [7.5, 5.2, 26], target: [0, 2.2, 5.5], fov: 50, orbit: true,
    map: [7.5, 26],
  },
  {
    id: 'entrance', number: '02', label: 'Welcome Entrance',
    title: 'Step into Paradise.', subtitle: 'An open, light-filled entrance leads you inside.',
    position: [-5.0, EYE_HEIGHT, 11.2], target: [-5.6, 1.4, 0.5], fov: 62,
    map: [-5.1, 8.9],
  },
  {
    id: 'displays', number: '03', label: 'Bakery',
    title: 'Fresh from the bakery.', subtitle: 'Glazed pastry cases, bright bottles, and warm brass details.',
    position: [1.37, 1.7, 10.6], target: [1.17, 1.45, 7.0], fov: 55,
    map: [1.37, 8.8],
  },
  {
    id: 'coffee', number: '04', label: 'Tea Stall',
    title: 'Freshly brewed, just for you.', subtitle: 'A dedicated tea stall completes the visit.',
    position: [5.1, EYE_HEIGHT, 11.3], target: [5.1, 1.65, 7.2], fov: 58,
    map: [5.1, 8.8],
  },
  {
    id: 'cash', number: '05', label: 'Cash Counter',
    title: 'Everything begins here.', subtitle: 'A glowing reception counter and the familiar SK welcome.',
    position: [-3.5, EYE_HEIGHT, 5.4], target: [-5.6, 1.3, 4.3], fov: 66,
    map: [-3.5, 5.4],
  },
  {
    id: 'waiting', number: '06', label: 'Waiting Area',
    title: 'Relax while you wait.', subtitle: 'Corner sofa seating by the store room.',
    position: [-2.6, 2.3, 1.4], target: [0.2, 0.8, 5.3], fov: 62,
    map: [0.2, 5.3],
  },
  {
    id: 'store', number: '07', label: 'Store Room',
    title: 'Stocked and ready.', subtitle: 'Shelves of supplies behind the bakery.',
    position: [3.1, 1.8, 3.8], target: [1.7, 1.05, 5.2], fov: 62,
    map: [2.4, 4.7],
  },
  {
    id: 'handwash', number: '08', label: 'Hand Wash Area',
    title: 'Wash up before you dine.', subtitle: 'Twin basins and a wide mirror by the cash counter.',
    position: [-5.9, EYE_HEIGHT, 2.45], target: [-5.93, 1.3, 0.95], fov: 62,
    map: [-5.9, 1.9],
  },
  {
    id: 'dining', number: '09', label: 'Dining Area',
    title: 'Stay a little longer.', subtitle: 'Soft cream seating, green walls, and golden picture lights.',
    // At the centre of the dining area, amid the ten sets: the camera stands
    // in the gap between the middle-row sets at their arrangement's centre,
    // looking south-west across the tables. The 360 orbit and the tour spin
    // both pivot around this point.
    position: [-1.17, EYE_HEIGHT, -2.05], target: [-2.6, 1.2, -3.6], fov: 62, orbit360: true,
    map: [-1.17, -2.05],
  },
  {
    id: 'kitchen', number: '10', label: 'Kitchen',
    title: 'Where the magic happens.', subtitle: 'Ranges, prep tables, and fresh-off-the-pass dishes.',
    position: [4.4, EYE_HEIGHT, 1.9], target: [6.2, 1.05, -1.4], fov: 62,
    map: [4.4, 1.9],
  },
];

// Each consecutive pair is sampled in tests. Yaw targets remain separate from collision geometry.
export const TOUR_KEYS = [
  { ...STOPS[0], dwell: 2.2, travel: 3.5 },
  { id: 'approach', position: [-5.0, EYE_HEIGHT, 13.8], target: [-4.9, 1.5, 4.5], fov: 60, dwell: 0.7, travel: 3 },
  { ...STOPS[1], dwell: 1.1, travel: 2.2 },
  { ...STOPS[2], dwell: 2.6, travel: 2.6 },
  { ...STOPS[3], dwell: 2.4, travel: 3.2 },
  { id: 'door-front', position: [-4.05, EYE_HEIGHT, 10.9], target: [-4.4, 1.45, 5.5], fov: 60, dwell: 0.25, travel: 2.6 },
  { id: 'foyer-door', position: [-4.05, EYE_HEIGHT, 6.09], target: [-4.4, 1.45, 4.6], fov: 60, dwell: 0.25, travel: 1.6 },
  { ...STOPS[4], dwell: 2.2, travel: 2.6 },
  // Walk in and out through the hand-wash door itself (east wall, z 1.9-2.45).
  { id: 'handwash-doorway', position: [-5.2, EYE_HEIGHT, 2.17], target: [-5.93, 1.3, 0.95], fov: 62, dwell: 0.3, throughDoor: true, travel: 1.8 },
  { id: 'handwash', position: [-5.9, EYE_HEIGHT, 2.45], target: [-5.93, 1.3, 0.95], fov: 62, dwell: 6, throughDoor: true, travel: 2.2 },
  { id: 'handwash-exit', position: [-5.2, EYE_HEIGHT, 2.17], target: [-2.3, 1.2, -2.4], fov: 62, dwell: 0.3, throughDoor: true, travel: 2.2 },
  // Slow full turn in place at the centre of the dining area.
  { ...STOPS[8], dwell: 25, spin360: true, travel: 2.8 },
  // After the spin, walk the central aisle east between the table rows.
  { id: 'centre-north', position: [-1.17, EYE_HEIGHT, -1.08], target: [2.0, 1.3, -1.0], fov: 62, dwell: 0.3, throughDoor: true, travel: 1.8 },
  { id: 'centre-east', position: [3.2, EYE_HEIGHT, -1.08], target: [3.65, 1.3, 0.9], fov: 62, dwell: 0.3, throughDoor: true, travel: 2 },
  { id: 'east-aisle', position: [2.6, EYE_HEIGHT, 2.9], target: [3.65, 1.3, 0.9], fov: 62, dwell: 0.3, travel: 2 },
  { id: 'mid-doorway', position: [3.65, EYE_HEIGHT, 0.8], target: [5.5, 1.1, -1.2], fov: 62, dwell: 0.4, throughDoor: true, travel: 1.8 },
  { id: 'kitchen', position: [4.4, EYE_HEIGHT, 1.9], target: [6.2, 1.05, -1.4], fov: 62, dwell: 6, throughDoor: true, travel: 2.4 },
];

export const WORLD_BOUNDS = { minX: -16, maxX: 16, minZ: -13, maxZ: 27 };
