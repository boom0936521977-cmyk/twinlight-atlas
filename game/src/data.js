// Twinlight Atlas — level catalogue.
// Every difference is data first: a point in the 600x500 scene space, a
// generous-but-fair hit radius, and a plain-language label shown when the
// player finds it. The scene painters in scenes.js read the same ids to
// decide what changes on the right-hand picture, so a listed difference is
// always a drawn difference, and vice versa.

export const SCENE_W = 600;
export const SCENE_H = 500;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor at Dusk',
    place: 'Lantern Quay',
    blurb: 'Fishing boats come home under a violet sky. Mind the sails, the lamps and one very patient cat.',
    time: 180,
    hints: 3,
    accent: '#ffb454',
    diffs: [
      { id: 'sail', x: 228, y: 268, r: 44, label: 'The big sail changed colour' },
      { id: 'flag', x: 208, y: 149, r: 30, label: 'The mast pennant flipped' },
      { id: 'birds', x: 398, y: 92, r: 38, label: 'A gull vanished from the flock' },
      { id: 'lamp', x: 486, y: 330, r: 34, label: 'The pier lantern went out' },
      { id: 'window', x: 532, y: 196, r: 30, label: 'The lighthouse window lit up' },
      { id: 'cat', x: 306, y: 402, r: 34, label: 'The quay cat slipped away' },
      { id: 'buoy', x: 392, y: 438, r: 32, label: 'The buoy changed its stripes' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Glass Greenhouse',
    place: 'Fernwick Conservatory',
    blurb: 'Morning light through old glass. Something among the orchids is not as it was.',
    time: 180,
    hints: 3,
    accent: '#7fd08a',
    diffs: [
      { id: 'orchid', x: 128, y: 262, r: 38, label: 'The orchid blooms turned pink' },
      { id: 'can', x: 452, y: 418, r: 38, label: 'The watering can is gone' },
      { id: 'butterfly', x: 338, y: 150, r: 34, label: 'A butterfly arrived' },
      { id: 'hanging', x: 492, y: 158, r: 38, label: 'A hanging fern disappeared' },
      { id: 'frog', x: 238, y: 432, r: 32, label: 'The stone frog hopped off' },
      { id: 'sunflower', x: 530, y: 322, r: 38, label: 'The sunflower lost a petal ring' },
    ],
  },
  {
    id: 'bakery',
    name: 'Bakery Row',
    place: 'Crumb & Ember Lane',
    blurb: 'Warm windows, striped awnings and a bicycle that may or may not still carry flowers.',
    time: 165,
    hints: 3,
    accent: '#ff8a6b',
    diffs: [
      { id: 'awning', x: 186, y: 240, r: 46, label: 'The awning stripes changed colour' },
      { id: 'wreath', x: 356, y: 318, r: 34, label: 'The door wreath vanished' },
      { id: 'basket', x: 486, y: 392, r: 38, label: 'The bicycle basket lost its flowers' },
      { id: 'smoke', x: 456, y: 62, r: 36, label: 'A chimney smoke puff is missing' },
      { id: 'sign', x: 96, y: 128, r: 34, label: 'The hanging sign changed its emblem' },
      { id: 'catwindow', x: 246, y: 292, r: 34, label: 'The window cat woke up' },
      { id: 'lamp2', x: 540, y: 238, r: 32, label: 'The street lamp went dark' },
    ],
  },
  {
    id: 'observatory',
    name: 'Observatory Hill',
    place: 'Northlight Dome',
    blurb: 'A clear night, a brass telescope, and a sky that refuses to sit still.',
    time: 150,
    hints: 2,
    accent: '#9db8ff',
    diffs: [
      { id: 'star', x: 150, y: 96, r: 36, label: 'A bright star appeared' },
      { id: 'moon', x: 500, y: 88, r: 40, label: 'The moon changed phase' },
      { id: 'telescope', x: 330, y: 300, r: 48, label: 'The telescope swung to a new angle' },
      { id: 'owl', x: 96, y: 330, r: 34, label: 'The owl left its branch' },
      { id: 'domewindow', x: 452, y: 268, r: 32, label: 'The dome window went dark' },
      { id: 'comet', x: 300, y: 130, r: 42, label: 'The comet grew a longer tail' },
      { id: 'flag2', x: 477, y: 167, r: 30, label: 'The dome flag changed colour' },
      { id: 'lanternpath', x: 196, y: 422, r: 32, label: 'A path lantern went out' },
    ],
  },
  {
    id: 'library',
    name: 'The Moonlit Library',
    place: 'Alder & Quill Reading Room',
    blurb: 'The final plate of the atlas: tall shelves, a sleeping fire and nine quiet changes.',
    time: 150,
    hints: 2,
    accent: '#e8c97a',
    diffs: [
      { id: 'globe', x: 120, y: 330, r: 40, label: 'The globe turned to a new ocean' },
      { id: 'clock', x: 300, y: 86, r: 38, label: 'The wall clock jumped an hour' },
      { id: 'teapot', x: 440, y: 378, r: 36, label: 'The teapot lost its steam' },
      { id: 'book', x: 192, y: 170, r: 34, label: 'A red book became green' },
      { id: 'fire', x: 538, y: 340, r: 42, label: 'The fire burned lower' },
      { id: 'cat2', x: 330, y: 442, r: 36, label: 'The rug cat changed colour' },
      { id: 'ladder', x: 420, y: 210, r: 40, label: 'The ladder slid along the shelf' },
      { id: 'candle', x: 108, y: 146, r: 32, label: 'A candle went out' },
      { id: 'windowmoon', x: 540, y: 110, r: 36, label: 'The moon moved in the window' },
    ],
  },
];

export function levelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
