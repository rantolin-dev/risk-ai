import { describe, expect, it } from 'vitest';
import { EJEMPLOS } from '../src/contenido/ejemplos.ts';
import {
  aplicar,
  calcular,
  CONTROLES,
  evaluar,
  EXPOSICION,
  IMPACTO,
  PESOS,
  terrenoDe,
  type Grado,
  type Pesos,
  type Puesto,
  type Respuestas,
} from '../src/motor/index.ts';

const GRADOS: Grado[] = [0, 1, 2, 3, 4];
const PUESTOS: Puesto[] = [0, 0.5, 1];
const todo = (g: Grado, c: Puesto): Respuestas => ({
  zonas: [],
  puntuadas: { dano: g, alcance: g, datos: g, autonomia: g, deteccion: g, herramienta: g },
  controles: { freno: c, pruebas: c, plan: c },
});
function* todas(): Generator<Respuestas> {
  for (const dano of GRADOS)
    for (const alcance of GRADOS)
      for (const datos of GRADOS)
        for (const autonomia of GRADOS)
          for (const deteccion of GRADOS)
            for (const herramienta of GRADOS)
              for (const freno of PUESTOS)
                for (const pruebas of PUESTOS)
                  for (const plan of PUESTOS)
                    yield {
                      zonas: [],
                      puntuadas: { dano, alcance, datos, autonomia, deteccion, herramienta },
                      controles: { freno, pruebas, plan },
                    };
}

describe('la cuenta', () => {
  it('va de 0 a 100, y los controles restan como mucho la mitad', () => {
    expect(calcular(todo(0, 0)).total).toBe(0);
    expect(calcular(todo(4, 0)).total).toBe(100);
    expect(calcular(todo(4, 1)).total).toBe(50);
  });

  it('en las 421.875 combinaciones, empeorar nunca baja y mejorar nunca sube', () => {
    let fallos = 0;
    let vistas = 0;
    for (const r of todas()) {
      vistas++;
      const { total } = calcular(r);
      if (total < 0 || total > 100) fallos++;
      for (const id of [...IMPACTO, ...EXPOSICION]) {
        const g = r.puntuadas[id] as Grado;
        if (g === 4) continue;
        const peor = { ...r, puntuadas: { ...r.puntuadas, [id]: (g + 1) as Grado } };
        if (calcular(peor).total < total) fallos++;
      }
      for (const id of CONTROLES) {
        if (r.controles[id] === 1) continue;
        if (calcular({ ...r, controles: { ...r.controles, [id]: 1 } }).total > total) fallos++;
      }
    }
    expect(vistas).toBe(421_875);
    expect(fallos).toBe(0);
  });

  it('un daño grave o datos muy delicados nunca bajan de 20', () => {
    for (const id of ['dano', 'datos'] as const) {
      const r = todo(0, 1);
      r.puntuadas[id] = 4;
      expect(calcular(r)).toMatchObject({ total: 20, suelo: true });
    }
  });

  it.each([
    ['actas', 8, 'prado'],
    ['agente', 52, 'montana'],
    ['curriculos', 46, 'montana'],
    ['chat', 36, 'dunas'],
    ['informe', 73, 'dragones'],
  ])('%s da %i: %s', (id, total, terreno) => {
    const r = EJEMPLOS.find((e) => e.id === id)!.respuestas;
    expect([evaluar(r).cuenta.total, evaluar(r).terreno]).toEqual([total, terreno]);
  });
});

describe('el resultado', () => {
  it('lo regulado nunca queda por debajo de Montaña, y se dice por qué', () => {
    const r = { ...todo(1, 1), zonas: ['regulado' as const] };
    expect(evaluar(r)).toMatchObject({ terreno: 'montana', porLey: true, posicion: 40 });
    expect(evaluar({ ...todo(4, 0), zonas: ['regulado'] })).toMatchObject({
      terreno: 'dragones',
      porLey: false,
    });
  });

  it('con tres dudas hay niebla y nunca sale Prado', () => {
    const r = todo(0, 1);
    r.puntuadas.alcance = 'no_se';
    r.controles.freno = 'no_se';
    expect(evaluar(r).niebla).toBe(false);
    r.puntuadas.autonomia = 'no_se';
    const e = evaluar(r);
    expect(e.niebla).toBe(true);
    expect(e.terreno).not.toBe('prado');
    expect(e.intervalo?.[0]).toBeLessThanOrEqual(e.cuenta.total);
    expect(e.intervalo?.[1]).toBeGreaterThanOrEqual(e.cuenta.total);
  });

  it('cada medida promete justo lo que baja, en orden y sin repetir', () => {
    let i = 0;
    for (const r of todas()) {
      if (i++ % 97) continue;
      const { medidas, cuenta } = evaluar(r);
      for (const m of medidas) {
        expect(cuenta.total - calcular(aplicar(r, [m.cambio])).total).toBe(m.baja);
      }
      expect(medidas.map((m) => m.baja)).toEqual(
        medidas.map((m) => m.baja).toSorted((a, b) => b - a),
      );
    }
  });
});

describe('qué solidez tienen los pesos', () => {
  /** Generador sencillo con semilla: la prueba da siempre lo mismo. */
  let semilla = 7;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const mover = (x: number) => x * (0.8 + 0.4 * azar());
  const normalizar = <T extends string>(o: Record<T, number>) => {
    const movidos = Object.entries<number>(o).map(([k, v]) => [k, mover(v)] as const);
    const suma = movidos.reduce((s, [, v]) => s + v, 0);
    return Object.fromEntries(movidos.map(([k, v]) => [k, v / suma])) as Record<T, number>;
  };

  it('moverlos un 20 % casi nunca cambia el terreno de los ejemplos', () => {
    const VECES = 2000;
    const cambian = EJEMPLOS.map(({ id, respuestas }) => {
      const base = terrenoDe(calcular(respuestas).total);
      let n = 0;
      for (let i = 0; i < VECES; i++) {
        const pesos: Pesos = {
          exposicion: normalizar(PESOS.exposicion),
          controles: normalizar(PESOS.controles),
          peor: mover(PESOS.peor),
          fijo: mover(PESOS.fijo),
          topeControles: mover(PESOS.topeControles),
        };
        if (terrenoDe(calcular(respuestas, pesos).total) !== base) n++;
      }
      return [id, n / VECES] as const;
    });
    console.log(Object.fromEntries(cambian));
    for (const [id, parte] of cambian) expect(parte, id).toBeLessThan(0.15);
  });
});
