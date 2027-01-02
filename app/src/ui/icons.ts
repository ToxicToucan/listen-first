/** The drawings on keys, on a grid of 11 by 10 dots. They are Press Pause's own. */

export const icons = {
  back: 'M0 4h1v2h-1zM1 3h1v4h-1zM2 2h1v6h-1zM3 1h1v8h-1zM4 4h7v2h-7z',
  /** A row that leads further in. */
  open: 'M3 0h2v1h-2zM4 1h2v1h-2zM5 2h2v1h-2zM6 3h2v3h-2zM5 6h2v1h-2zM4 7h2v1h-2zM3 8h2v1h-2z',
  play: 'M3 0h1v9h-1zM4 1h1v7h-1zM5 2h1v5h-1zM6 3h1v3h-1zM7 4h1v1h-1z',
  pause: 'M2 1h2v8h-2zM7 1h2v8h-2z',
  /** A round dot. */
  record: 'M4 1h3v1h-3zM3 2h5v1h-5zM2 3h7v3h-7zM3 6h5v1h-5zM4 7h3v1h-3z',
  stop: 'M2 1h7v8h-7z',
  star: 'M5 0h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM0 3h5v1h-5zM6 3h5v1h-5zM1 4h1v1h-1zM9 4h1v1h-1zM2 5h1v1h-1zM8 5h1v1h-1zM2 6h1v1h-1zM8 6h1v1h-1zM2 7h1v1h-1zM4 7h3v1h-3zM8 7h1v1h-1zM2 8h2v1h-2zM7 8h2v1h-2z',
  starred:
    'M5 0h1v1h-1zM4 1h3v1h-3zM4 2h3v1h-3zM0 3h11v1h-11zM1 4h9v1h-9zM2 5h7v1h-7zM2 6h7v1h-7zM2 7h7v1h-7zM2 8h2v1h-2zM7 8h2v1h-2z',
  home: 'M5 0h1v1h1v1h1v1h1v1h1v1h1v1h-1v4H7V6H4v4H1V6H0V5h1V4h1V3h1V2h1V1h1z',
  /** Back to where it began. */
  start: 'M1 1h2v8h-2zM4 4h1v2h-1zM5 3h1v4h-1zM6 2h1v6h-1zM7 1h1v8h-1zM8 0h1v10h-1z',
  /** Again and again. */
  loop: 'M7 0h1v1h1v1h1v1H9v1H8v1H7V3H2v2H0V2h1V1h6zM9 5h2v3h-1v1H4v1H3V9H2V8H1V7h1V6h1V5h1v2h5z',
  /** Opens and shuts a box. */
  more: 'M5 1h2v3h3v2H7v3H5V6H2V4h3z',
  less: 'M2 4h8v2H2z',
  rewind: 'M1 4h1v1h-1zM2 3h1v3h-1zM3 2h1v5h-1zM4 1h1v7h-1zM6 4h1v1h-1zM7 3h1v3h-1zM8 2h1v5h-1zM9 1h1v7h-1z',
  skip: 'M1 1h1v7h-1zM2 2h1v5h-1zM3 3h1v3h-1zM4 4h1v1h-1zM6 1h1v7h-1zM7 2h1v5h-1zM8 3h1v3h-1zM9 4h1v1h-1z',
  speaker:
    'M0 3h2v4h-2zM2 2h1v6h-1zM3 1h1v8h-1zM4 0h1v10h-1zM6 3h1v1h-1zM7 4h1v2h-1zM6 6h1v1h-1zM8 1h1v1h-1zM9 2h1v1h-1zM10 3h1v4h-1zM9 7h1v1h-1zM8 8h1v1h-1z',
  list: 'M0 1h2v2h-2zM4 1h7v1h-7zM0 5h2v2h-2zM4 5h7v1h-7zM4 9h5v1h-5z',
  done: 'M9 1h2v1h-2zM8 2h2v1h-2zM7 3h2v1h-2zM0 4h2v1h-2zM6 4h2v1h-2zM1 5h2v1h-2zM5 5h2v1h-2zM2 6h4v1h-4zM3 7h2v1h-2z',
  bin: 'M4 0h3v1h3v1H1V1h3zM2 3h7v7H2zM3 4v5h1V4zM5 4v5h1V4zM7 4v5h1V4z',
  close:
    'M1 2h1V1h1v1h1v1h1v1h1V3h1V2h1V1h1v1h1v1H9v1H8v1H7v1h1v1h1v1h1v1H9v1H8V9H7V8H6V7H5v1H4v1H3v1H2V9H1V8h1V7h1V6h1V5H3V4H2V3H1z',
  undo: 'M3 1h1v5h-1zM2 2h1v3h-1zM1 3h1v1h-1zM4 3h4v1h-4zM8 4h1v1h-1zM9 5h1v2h-1zM8 7h1v1h-1zM4 8h4v1h-4z',
  manage:
    'M4 1h3v1h-3zM4 2h3v1h-3zM4 3h3v1h-3zM1 4h9v1h-9zM1 5h9v1h-9zM1 6h9v1h-9zM4 7h3v1h-3zM4 8h3v1h-3zM4 9h3v1h-3z',
  pad: 'M1 0h1v1h-1zM3 0h1v1h-1zM5 0h1v1h-1zM7 0h1v1h-1zM9 0h1v1h-1zM0 1h11v1h-11zM0 2h1v1h-1zM10 2h1v1h-1zM0 3h1v1h-1zM2 3h7v1h-7zM10 3h1v1h-1zM0 4h1v1h-1zM10 4h1v1h-1zM0 5h1v1h-1zM2 5h7v1h-7zM10 5h1v1h-1zM0 6h1v1h-1zM10 6h1v1h-1zM0 7h1v1h-1zM2 7h4v1h-4zM10 7h1v1h-1zM0 8h1v1h-1zM10 8h1v1h-1zM0 9h11v1h-11z',
  settings:
    'M0 1h5v1H0zM5 0h2v3H5zM7 1h4v1H7zM0 4h2v1H0zM2 3h2v3H2zM4 4h7v1H4zM0 7h7v1H0zM7 6h2v3H7zM9 7h2v1H9z',
  notes:
    'M1 0h6v1h-6zM1 1h1v1h-1zM6 1h2v1h-2zM1 2h1v1h-1zM6 2h3v1h-3zM1 3h1v1h-1zM8 3h1v1h-1zM1 4h1v1h-1zM3 4h4v1h-4zM8 4h1v1h-1zM1 5h1v1h-1zM8 5h1v1h-1zM1 6h1v1h-1zM3 6h4v1h-4zM8 6h1v1h-1zM1 7h1v1h-1zM8 7h1v1h-1zM1 8h1v1h-1zM3 8h2v1h-2zM8 8h1v1h-1zM1 9h8v1h-8z',
  search:
    'M2 0h5v1h-5zM1 1h2v1h-2zM6 1h2v1h-2zM1 2h1v1h-1zM7 2h1v1h-1zM1 3h1v1h-1zM7 3h1v1h-1zM1 4h1v1h-1zM7 4h1v1h-1zM1 5h2v1h-2zM6 5h2v1h-2zM2 6h6v1h-6zM7 7h2v1h-2zM8 8h2v1h-2zM9 9h2v1h-2z',
  script:
    'M0 0h2v1h-2zM4 0h2v1h-2zM8 0h2v1h-2zM1 1h2v1h-2zM5 1h2v1h-2zM9 1h2v1h-2zM0 2h11v1h-11zM0 3h1v1h-1zM10 3h1v1h-1zM0 4h1v1h-1zM2 4h6v1h-6zM10 4h1v1h-1zM0 5h1v1h-1zM10 5h1v1h-1zM0 6h1v1h-1zM2 6h6v1h-6zM10 6h1v1h-1zM0 7h1v1h-1zM10 7h1v1h-1zM0 8h1v1h-1zM10 8h1v1h-1zM0 9h11v1h-11z',
  turn: 'M3 1h5v1h1v1h1v2h1v1h-1v1H9V6H8V5h1V4H8V3H3v1H2v3h1v1h4v1h1v1H3V9H2V8H1V3h1V2h1z',
  covers: 'M1 0h4v4h-4zM6 0h4v4h-4zM1 5h4v4h-4zM6 5h4v4h-4z',
  paste: 'M4 0h3v1h2v9H2V1h2zM4 1v1h3V1zM3 3v6h5V3zM4 4h3v1H4zM4 6h3v1H4z',
  camera: 'M3 1h5v1h3v7H0V2h3zM4 3v1H3v3h1v1h3V7h1V4H7V3zM4 4h3v3H4z',
  clock:
    'M2 0h7v1h-7zM1 1h1v1h-1zM9 1h1v1h-1zM0 2h1v1h-1zM5 2h1v1h-1zM10 2h1v1h-1zM0 3h1v1h-1zM5 3h1v1h-1zM10 3h1v1h-1zM0 4h1v1h-1zM5 4h1v1h-1zM10 4h1v1h-1zM0 5h1v1h-1zM5 5h4v1h-4zM10 5h1v1h-1zM0 6h1v1h-1zM10 6h1v1h-1zM0 7h1v1h-1zM10 7h1v1h-1zM1 8h1v1h-1zM9 8h1v1h-1zM2 9h7v1h-7z',
  pen: 'M8 0h1v1h1v1h1v1h-1v1h-1V3H8V2H7V1h1zM6 2h1v1h1v1h1v1H8v1H7v1H6v1H5v1H4v1H1V7h1V6h1V5h1V4h1V3h1zM2 8v1h1V8z',
  frame: 'M0 0h3v1H1v2H0zM8 0h3v3h-1V1H8zM0 7h1v2h2v1H0zM10 7h1v3H8V9h2zM4 3h3v1H4zM4 6h3v1H4z',
  mute: 'M0 3h2v4h-2zM2 2h1v6h-1zM3 1h1v8h-1zM4 0h1v10h-1zM6 3h1v1h1v1h1V4h1V3h1v1h-1v1H9v1h1v1h1v1h-1V7H9V6H8v1H7v1H6V7h1V6h1V5H7V4H6z',
  flag: 'M1 0h2v1h7v1H9v1H8v1h1v1h1v1H3v4H1z',
  next: 'M0 1h7v1H0zM0 4h7v1H0zM0 7h4v1H0zM7 5h1v1h1v1h1v1H9v1H8v1H7z',
  send: 'M5 0h1v1h1v1h1v1h1v1H7v3H4V4H2V3h1V2h1V1h1zM0 6h2v2h7V6h2v4H0z',
  copy: 'M0 0h7v2h4v8H4V8H0zM1 1v6h3V2h2V1zM5 3v6h5V3z',
  /** A page in panels, with someone speaking. Its dots are half as large, as in the two after it. */
  comic:
    'M0 0h11v0.5h-11zM0 0.5h11v0.5h-11zM0 1h1v0.5h-1zM10 1h1v0.5h-1zM0 1.5h1v0.5h-1zM2.5 1.5h6.5v0.5h-6.5zM10 1.5h1v0.5h-1zM0 2h1v0.5h-1zM2 2h7.5v0.5h-7.5zM10 2h1v0.5h-1zM0 2.5h1v0.5h-1zM2 2.5h2v0.5h-2zM4.5 2.5h1v0.5h-1zM6 2.5h1v0.5h-1zM7.5 2.5h2v0.5h-2zM10 2.5h1v0.5h-1zM0 3h1v0.5h-1zM2 3h7.5v0.5h-7.5zM10 3h1v0.5h-1zM0 3.5h1v0.5h-1zM2.5 3.5h6.5v0.5h-6.5zM10 3.5h1v0.5h-1zM0 4h1v0.5h-1zM3.5 4h1.5v0.5h-1.5zM10 4h1v0.5h-1zM0 4.5h1v0.5h-1zM3.5 4.5h0.5v0.5h-0.5zM10 4.5h1v0.5h-1zM0 5h1v0.5h-1zM10 5h1v0.5h-1zM0 5.5h11v0.5h-11zM0 6h11v0.5h-11zM0 6.5h1v0.5h-1zM4 6.5h1v0.5h-1zM10 6.5h1v0.5h-1zM0 7h1v0.5h-1zM4 7h1v0.5h-1zM10 7h1v0.5h-1zM0 7.5h1v0.5h-1zM4 7.5h1v0.5h-1zM10 7.5h1v0.5h-1zM0 8h1v0.5h-1zM4 8h1v0.5h-1zM10 8h1v0.5h-1zM0 8.5h1v0.5h-1zM4 8.5h1v0.5h-1zM10 8.5h1v0.5h-1zM0 9h11v0.5h-11zM0 9.5h11v0.5h-11z',
  web: 'M4 0h3v0.5h-3zM3 0.5h5v0.5h-5zM2 1h2.5v0.5h-2.5zM5 1h1v0.5h-1zM6.5 1h2.5v0.5h-2.5zM1.5 1.5h1.5v0.5h-1.5zM3.5 1.5h1v0.5h-1zM5 1.5h1v0.5h-1zM6.5 1.5h1v0.5h-1zM8 1.5h1.5v0.5h-1.5zM1.5 2h1v0.5h-1zM3.5 2h0.5v0.5h-0.5zM5 2h1v0.5h-1zM7 2h0.5v0.5h-0.5zM8.5 2h1v0.5h-1zM1 2.5h1v0.5h-1zM3.5 2.5h0.5v0.5h-0.5zM5 2.5h1v0.5h-1zM7 2.5h0.5v0.5h-0.5zM9 2.5h1v0.5h-1zM1 3h1v0.5h-1zM3 3h1v0.5h-1zM5 3h1v0.5h-1zM7 3h1v0.5h-1zM9 3h1v0.5h-1zM0.5 3.5h1v0.5h-1zM3 3.5h1v0.5h-1zM5 3.5h1v0.5h-1zM7 3.5h1v0.5h-1zM9.5 3.5h1v0.5h-1zM0.5 4h1v0.5h-1zM3 4h1v0.5h-1zM5 4h1v0.5h-1zM7 4h1v0.5h-1zM9.5 4h1v0.5h-1zM0.5 4.5h10v0.5h-10zM0.5 5h10v0.5h-10zM0.5 5.5h1v0.5h-1zM3 5.5h1v0.5h-1zM5 5.5h1v0.5h-1zM7 5.5h1v0.5h-1zM9.5 5.5h1v0.5h-1zM0.5 6h1v0.5h-1zM3 6h1v0.5h-1zM5 6h1v0.5h-1zM7 6h1v0.5h-1zM9.5 6h1v0.5h-1zM1 6.5h1v0.5h-1zM3 6.5h1v0.5h-1zM5 6.5h1v0.5h-1zM7 6.5h1v0.5h-1zM9 6.5h1v0.5h-1zM1 7h1v0.5h-1zM3.5 7h0.5v0.5h-0.5zM5 7h1v0.5h-1zM7 7h0.5v0.5h-0.5zM9 7h1v0.5h-1zM1.5 7.5h1v0.5h-1zM3.5 7.5h0.5v0.5h-0.5zM5 7.5h1v0.5h-1zM7 7.5h0.5v0.5h-0.5zM8.5 7.5h1v0.5h-1zM1.5 8h1.5v0.5h-1.5zM3.5 8h1v0.5h-1zM5 8h1v0.5h-1zM6.5 8h1v0.5h-1zM8 8h1.5v0.5h-1.5zM2 8.5h2.5v0.5h-2.5zM5 8.5h1v0.5h-1zM6.5 8.5h2.5v0.5h-2.5zM3 9h5v0.5h-5zM4 9.5h3v0.5h-3z',
  write:
    'M0.5 0.5h7.5v0.5h-7.5zM9 0.5h1v0.5h-1zM0.5 1h7.5v0.5h-7.5zM8.5 1h2v0.5h-2zM0.5 1.5h1v0.5h-1zM7 1.5h0.5v0.5h-0.5zM9 1.5h1.5v0.5h-1.5zM0.5 2h1v0.5h-1zM8.5 2h2v0.5h-2zM0.5 2.5h1v0.5h-1zM2.5 2.5h4v0.5h-4zM8 2.5h0.5v0.5h-0.5zM9 2.5h1v0.5h-1zM0.5 3h1v0.5h-1zM7.5 3h1.5v0.5h-1.5zM0.5 3.5h1v0.5h-1zM7 3.5h2v0.5h-2zM0.5 4h1v0.5h-1zM2.5 4h2.5v0.5h-2.5zM6.5 4h2v0.5h-2zM0.5 4.5h1v0.5h-1zM6 4.5h2v0.5h-2zM0.5 5h1v0.5h-1zM5.5 5h2v0.5h-2zM0.5 5.5h1v0.5h-1zM2.5 5.5h1v0.5h-1zM5 5.5h2v0.5h-2zM0.5 6h1v0.5h-1zM4.5 6h2v0.5h-2zM7.5 6h0.5v0.5h-0.5zM0.5 6.5h1v0.5h-1zM4 6.5h2v0.5h-2zM7 6.5h1v0.5h-1zM0.5 7h1v0.5h-1zM4 7h1v0.5h-1zM7 7h1v0.5h-1zM0.5 7.5h1v0.5h-1zM3.5 7.5h0.5v0.5h-0.5zM7 7.5h1v0.5h-1zM0.5 8h1v0.5h-1zM7 8h1v0.5h-1zM0.5 8.5h7.5v0.5h-7.5zM0.5 9h7.5v0.5h-7.5z',
  photo: 'M0 1h11v8H0zM1 2v5h1V6h1V5h1V4h1v1h1v1h1V5h1v1h1v1h1V2zM7 3h2v1H7z',
  pin: 'M3 0h5v1H7v3h1v1h1v1H6v4H5V6H2V5h1V4h1V1H3z',
  /** What else can be done with something. */
  dots: 'M1 4h2v2H1zM4.5 4h2v2h-2zM8 4h2v2H8z',
  file: 'M2 0h5v1h1v1h1v8H2zM3 1v8h5V3H6V1z',
} as const;
export type IconName = keyof typeof icons;
