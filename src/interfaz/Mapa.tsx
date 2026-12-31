import type { CSSProperties } from 'react';
import { CORTES, type Terreno } from '../motor/index.ts';
import { DIBUJO, Heroe, type Dibujo } from './dibujos.tsx';

const R = 56;
const W = Math.sqrt(3) * R;
const n = (x: number) => x.toFixed(1);
const HEX = [
  [0, -R],
  [W / 2, -R / 2],
  [W / 2, R / 2],
  [0, R],
  [-W / 2, R / 2],
  [-W / 2, -R / 2],
]
  .map(([x, y]) => `${n(x ?? 0)},${n(y ?? 0)}`)
  .join(' ');
const CANTO = `M${n(-W / 2)} ${R / 2}V${R / 2 + 15}L0 ${R + 15}L${n(W / 2)} ${R / 2 + 15}V${R / 2}L0 ${R}Z`;

/** Diez columnas: cada casilla de la fila central son diez puntos de la cuenta. */
const COLUMNAS = 10;
const SUELO: Record<Terreno, string> = {
  prado: 'prado',
  dunas: 'arena',
  montana: 'roca',
  dragones: 'agua',
};
// Tres filas de diez. El punto deja la casilla vacía, para que se vea al personaje.
const ESCENARIO: (Dibujo | undefined)[][] = [
  ['bosque', 'hierba', 'dunas', undefined, 'monte', 'monte', 'olas', undefined, 'dragon', 'olas'],
  [
    'campamento',
    undefined,
    undefined,
    'dunas',
    undefined,
    'monte',
    'olas',
    'dragon',
    undefined,
    'dragon',
  ],
  [
    'hierba',
    'bosque',
    undefined,
    'dunas',
    'monte',
    undefined,
    undefined,
    'olas',
    'olas',
    undefined,
  ],
];
const terrenoDeColumna = (c: number): Terreno => {
  const puntos = c * 10;
  if (puntos >= CORTES.dragones) return 'dragones';
  if (puntos >= CORTES.montana) return 'montana';
  return puntos >= CORTES.dunas ? 'dunas' : 'prado';
};
const xDe = (puntos: number) => (Math.min(99, Math.max(1, puntos)) / 10 - 0.5) * W;

type Props = {
  /** Sin posición, el mapa está por descubrir. */
  posicion?: number;
  /** De dónde se viene, cuando ya se han aplicado medidas. */
  antes?: number;
  niebla?: boolean;
  descripcion: string;
};

export function Mapa({ posicion, antes, niebla, descripcion }: Props) {
  const columna = posicion === undefined ? undefined : Math.min(9, Math.floor(posicion / 10));
  return (
    <div className="ventana">
      <svg
        style={{ '--p': (posicion ?? 0) / 100 } as CSSProperties}
        className="mapa"
        viewBox={`${n(-W / 2 - 6)} -146 ${n(W * COLUMNAS + W / 2 + 12)} 306`}
        role="img"
        aria-label={descripcion}
        data-oculto={posicion === undefined || undefined}
        data-niebla={niebla || undefined}
      >
        {ESCENARIO.map((fila, f) =>
          fila.map((dibujo, c) => (
            <g
              key={`${f}-${c}`}
              transform={`translate(${n(W * c + (f === 1 ? 0 : W / 2))} ${n((f - 1) * 1.5 * R)})`}
              className={`casilla ${SUELO[terrenoDeColumna(c)]}`}
              data-vista={
                (posicion === undefined && ((f === 1 && c === 0) || (f === 0 && c === 8))) ||
                undefined
              }
              data-aqui={(f === 1 && c === columna) || undefined}
            >
              <path d={CANTO} className="canto" />
              <polygon points={HEX} className="cara" />
              <g className="dibujo">{dibujo && DIBUJO[dibujo]}</g>
            </g>
          )),
        )}
        {antes !== undefined && antes !== posicion && (
          <g className="huella" transform={`translate(${n(xDe(antes))} 0)`}>
            <path d="M-9-9 9 9M9-9-9 9" />
          </g>
        )}
        {posicion !== undefined && (
          <g
            className="heroe"
            style={{ transform: `translate(${n(xDe(posicion) - 16)}px, -34px)` }}
          >
            <Heroe />
          </g>
        )}
      </svg>
    </div>
  );
}

/** El mapa en una línea, para no perderlo de vista mientras se eligen medidas. */
export function Regla({ posicion, antes }: { posicion: number; antes: number }) {
  return (
    <span className="regla" aria-hidden="true">
      {Array.from({ length: COLUMNAS }, (_, c) => (
        <i key={c} className={SUELO[terrenoDeColumna(c)]} />
      ))}
      {antes !== posicion && <s style={{ left: `${antes}%` }} />}
      <b style={{ left: `${posicion}%` }} />
    </span>
  );
}
