import type { ReactNode } from 'react';

// Los mismos dibujos del mapa de rubenantolin.com.
const arbol = (x: number, y: number, e = 1) => (
  <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${e})`}>
    <ellipse cx="5" cy="13" rx="15" ry="5" className="sombra" />
    <path d="M-2 4h5v10h-5z" fill="#6b4632" />
    <path d="M0-24C9-14 15-3 14 3 10 9-10 9-14 3-15-3-9-14 0-24Z" fill="#2f7d5b" />
    <path d="M0-24C9-14 15-3 14 3 11 7 4 8 0 8 5-2 5-14 0-24Z" fill="#1d5a47" />
  </g>
);

export const DIBUJO = {
  bosque: [arbol(-20, -8), arbol(16, -14, 0.9), arbol(0, 14, 1.1), arbol(28, 14, 0.8)],
  monte: (
    <>
      <path d="M-42 26C-30 6-22-18-12-30-2-18 8 4 20 26Z" fill="#8894a0" />
      <path d="M-12-30C-2-18 8 4 20 26H-4C-8 6-6-14-12-30Z" fill="#5f6c7a" />
      <path d="M-12-30-22-12l6 4 5-5 6 6 4-3Z" fill="#fff" />
      <path d="M2 28C12 12 16 2 24-4 32 4 36 16 42 28Z" fill="#76838f" />
      <path d="M24-4C32 4 36 16 42 28H28C26 16 28 6 24-4Z" fill="#525f6c" />
    </>
  ),
  olas: (
    <g fill="none" stroke="#c9f2ee" strokeWidth="3" strokeLinecap="round">
      <path d="M-28-12q7-7 14 0t14 0" />
      <path d="M2 8q7-7 14 0t14 0" />
      <path d="M-24 26q7-7 14 0t14 0" />
    </g>
  ),
  hierba: (
    <g fill="none" stroke="#3f8a55" strokeWidth="3" strokeLinecap="round">
      <path d="M-24-6l-3-9M-20-6v-11M-16-6l3-9M12-16l-3-9M16-16v-11M20-16l3-9M4 22l-3-9M8 22V11M12 22l3-9" />
    </g>
  ),
  dunas: (
    <>
      <path d="M-40 6C-26-12-10-10 6 6Z" fill="#d9a860" />
      <path d="M-8 24C6 4 24 6 38 24Z" fill="#cf9a50" />
      <path
        d="M24 0v-16M24-6h-7v-6M24-4h7v-7"
        fill="none"
        stroke="#2f7d5b"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  dragon: (
    <>
      <path
        d="M-38 20a14 16 0 0 1 28 0h-8a6 8 0 0 0-12 0zM-8 20a13 20 0 0 1 26 0h-8a5 11 0 0 0-10 0z"
        fill="#c43d5c"
      />
      <path
        d="M20 20C22 2 12-6 14-20 16-32 30-34 34-26l8 5c1 6-5 8-12 6-5 6 2 16 0 35z"
        fill="#e25474"
      />
      <path d="M17-28l-7-9 11 4 3-9 5 12z" fill="#8f2745" />
      <circle cx="29" cy="-24" r="2.600" fill="#fff" />
      <path
        d="M-40 23q7-6 14 0t14 0 14 0 14 0 14 0 12 0"
        fill="none"
        stroke="#c9f2ee"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  campamento: (
    <>
      <ellipse cx="2" cy="22" rx="36" ry="6" className="sombra" />
      <path d="M-32 20-8-22 16 20z" fill="#fff1d6" />
      <path d="M-8-22 16 20H0z" fill="#e3c79c" />
      <path d="M-8-8-17 20H1z" fill="#513a33" />
    </>
  ),
} satisfies Record<string, ReactNode>;
export type Dibujo = keyof typeof DIBUJO;

// Un píxel por letra: p pelo, c cara, o ojos, r camiseta, b pantalón, m mochila.
const COLOR: Record<string, string> = {
  p: '#33221d',
  c: '#f3c39b',
  o: '#10282b',
  r: '#ff6542',
  b: '#26415e',
  m: '#8a5a3c',
  w: '#fff',
};
const SPRITE = [
  '..pppp..',
  '.pppppp.',
  '.pccccp.',
  '.cococc.',
  '.pccccp.',
  'mrrwwrr.',
  'mrrrrrrc',
  'mcrrrr..',
  '.bbbbbb.',
  '.bb..bb.',
  '.pp..pp.',
];

export const Heroe = () => (
  <>
    <ellipse cx="16" cy="45" rx="16" ry="4" className="sombra" />
    {SPRITE.flatMap((fila, y) =>
      [...fila].map(
        (p, x) =>
          p !== '.' && (
            <rect key={`${x}-${y}`} x={x * 4} y={y * 4} width="4.2" height="4.2" fill={COLOR[p]} />
          ),
      ),
    )}
  </>
);
