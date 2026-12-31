import type { Respuestas } from '../motor/index.ts';

export type Ejemplo = { id: string; nombre: string; respuestas: Respuestas };

const caso = (
  id: string,
  nombre: string,
  zonas: Respuestas['zonas'],
  [dano, alcance, datos]: [N, N, N],
  [autonomia, deteccion, herramienta]: [N, N, N],
  [freno, pruebas, plan]: [C, C, C],
): Ejemplo => ({
  id,
  nombre,
  respuestas: {
    zonas,
    puntuadas: { dano, alcance, datos, autonomia, deteccion, herramienta },
    controles: { freno, pruebas, plan },
  },
});
type N = Respuestas['puntuadas']['dano'];
type C = Respuestas['controles']['freno'];

/** Los tres primeros se ofrecen en la entrada. Todos fijan el cálculo en las pruebas. */
export const EJEMPLOS: Ejemplo[] = [
  caso('actas', 'Resumir las actas de mi equipo', [], [1, 1, 1], [1, 1, 0], [1, 0.5, 0.5]),
  caso('agente', 'Un agente que paga facturas', [], [3, 2, 2], [4, 3, 1], [0, 0.5, 0]),
  caso(
    'curriculos',
    'Una primera criba de currículos',
    ['regulado'],
    [3, 2, 3],
    [2, 3, 1],
    [0.5, 0, 0],
  ),
  caso('chat', 'Un chat para clientes', ['transparencia'], [2, 2, 3], [4, 3, 0], [0.5, 1, 0.5]),
  caso('informe', 'Un informe médico en mi cuenta personal', [], [4, 4, 4], [1, 3, 3], [0, 0, 0]),
];
