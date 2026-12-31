import {
  CONTROLES,
  EXPOSICION,
  IMPACTO,
  type Cambio,
  type Control,
  type Cuenta,
  type Grado,
  type Medida,
  type NoSe,
  type Puesto,
  type Puntuada,
  type Respuestas,
  type Resultado,
  type Terreno,
} from './tipos.ts';

export const PESOS = {
  exposicion: { autonomia: 0.4, deteccion: 0.35, herramienta: 0.25 },
  controles: { freno: 0.4, pruebas: 0.35, plan: 0.25 },
  /** Cuánto cuenta la peor respuesta de impacto frente a la media. */
  peor: 0.6,
  /** Parte del impacto que cuenta aunque la exposición sea mínima. */
  fijo: 0.4,
  /** Nadie audita las respuestas, así que los controles restan como mucho la mitad. */
  topeControles: 0.5,
} as const;
export type Pesos = {
  exposicion: Record<(typeof EXPOSICION)[number], number>;
  controles: Record<Control, number>;
  peor: number;
  fijo: number;
  topeControles: number;
};

export const CORTES: Record<Terreno, number> = { prado: 0, dunas: 20, montana: 40, dragones: 60 };
const SUELO = 20;
const DUDAS_PARA_NIEBLA = 3;
/** Ante la duda, prudencia. */
const GRADO_SI_NO_SE: Grado = 3;

const grado = (x: Grado | NoSe): Grado => (x === 'no_se' ? GRADO_SI_NO_SE : x);
const puesto = (x: Puesto | NoSe): Puesto => (x === 'no_se' ? 0 : x);

export function calcular(r: Respuestas, pesos: Pesos = PESOS): Cuenta {
  const p = (id: Puntuada) => grado(r.puntuadas[id]);
  const graves = IMPACTO.map(p);
  const media = graves.reduce<number>((a, b) => a + b, 0) / graves.length;
  const impacto = (pesos.peor * Math.max(...graves) + (1 - pesos.peor) * media) / 4;
  const exposicion = EXPOSICION.reduce((s, id) => s + pesos.exposicion[id] * p(id), 0) / 4;
  const controles = CONTROLES.reduce(
    (s, id) => s + pesos.controles[id] * puesto(r.controles[id]),
    0,
  );
  const partida = 100 * impacto * (pesos.fijo + (1 - pesos.fijo) * exposicion);
  const final = partida * (1 - pesos.topeControles * controles);
  const suelo = (p('dano') === 4 || p('datos') === 4) && final < SUELO;
  // El pequeño margen evita que 19,999999 y 20 caigan en terrenos distintos.
  const total = Math.round((suelo ? SUELO : final) + 1e-9);
  return { impacto, exposicion, controles, partida, suelo, total };
}

export function terrenoDe(total: number): Terreno {
  if (total >= CORTES.dragones) return 'dragones';
  if (total >= CORTES.montana) return 'montana';
  if (total >= CORTES.dunas) return 'dunas';
  return 'prado';
}

const contarDudas = (r: Respuestas): number =>
  [...Object.values(r.puntuadas), ...Object.values(r.controles)].filter((x) => x === 'no_se')
    .length;

/** Sustituye los «no lo sé» por lo mejor o lo peor que podrían ser. */
function aclarar(r: Respuestas, a: Grado, b: Puesto): Respuestas {
  const cambiar = <T extends string, V>(o: Record<T, V | NoSe>, v: V) =>
    Object.fromEntries(Object.entries(o).map(([k, x]) => [k, x === 'no_se' ? v : x])) as Record<
      T,
      V
    >;
  return {
    zonas: r.zonas,
    puntuadas: cambiar(r.puntuadas, a),
    controles: cambiar(r.controles, b),
  };
}

export function aplicar(r: Respuestas, cambios: Cambio[]): Respuestas {
  const nuevo = { ...r, puntuadas: { ...r.puntuadas }, controles: { ...r.controles } };
  for (const c of cambios) {
    if (c.a === 1 && esControl(c.pregunta)) nuevo.controles[c.pregunta] = 1;
    else if (!esControl(c.pregunta)) nuevo.puntuadas[c.pregunta] = c.a;
  }
  return nuevo;
}
const esControl = (id: Puntuada | Control): id is Control =>
  (CONTROLES as readonly string[]).includes(id);

/** Qué se puede cambiar de verdad en cada respuesta. El daño y el alcance no se eligen. */
function cambiosPosibles(r: Respuestas): Cambio[] {
  const cambios: Cambio[] = [];
  const { autonomia, deteccion, herramienta, datos } = r.puntuadas;
  if (grado(autonomia) > 1) cambios.push({ pregunta: 'autonomia', a: 1 });
  if (grado(deteccion) > 2) cambios.push({ pregunta: 'deteccion', a: 2 });
  if (grado(herramienta) > 0) cambios.push({ pregunta: 'herramienta', a: 0 });
  // Quitar datos baja un escalón, no los hace desaparecer.
  if (grado(datos) > 1) cambios.push({ pregunta: 'datos', a: (grado(datos) - 1) as Grado });
  for (const id of CONTROLES) {
    if (puesto(r.controles[id]) < 1) cambios.push({ pregunta: id, a: 1 });
  }
  return cambios;
}

/** Cada medida se prueba en la propia cuenta: la bajada es la diferencia real. */
function medidasPara(r: Respuestas): Medida[] {
  const { total } = calcular(r);
  return cambiosPosibles(r)
    .map((cambio) => ({
      id: cambio.pregunta,
      cambio,
      baja: total - calcular(aplicar(r, [cambio])).total,
    }))
    .filter((m) => m.baja >= 1)
    .sort((a, b) => b.baja - a.baja);
}

export function evaluar(r: Respuestas): Resultado {
  const cuenta = calcular(r);
  const dudas = contarDudas(r);
  const niebla = dudas >= DUDAS_PARA_NIEBLA;
  const segunCuenta = terrenoDe(cuenta.total);
  const regulado = r.zonas.includes('regulado');
  const porLey = regulado && cuenta.total < CORTES.montana;
  const terreno = porLey ? 'montana' : niebla && segunCuenta === 'prado' ? 'dunas' : segunCuenta;
  return {
    cuenta,
    terreno,
    porLey,
    posicion: Math.max(cuenta.total, CORTES[terreno]),
    dudas,
    niebla,
    ...(dudas
      ? {
          intervalo: [
            calcular(aclarar(r, 0, 1)).total,
            calcular(aclarar(r, 4, 0)).total,
          ] as const as [number, number],
        }
      : {}),
    medidas: medidasPara(r),
  };
}
