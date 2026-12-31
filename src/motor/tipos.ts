/** Respuesta puntuada: de 0 (sin riesgo) a 4 (lo peor). */
export type Grado = 0 | 1 | 2 | 3 | 4;
export type NoSe = 'no_se';

export const IMPACTO = ['dano', 'alcance', 'datos'] as const;
export const EXPOSICION = ['autonomia', 'deteccion', 'herramienta'] as const;
export const CONTROLES = ['freno', 'pruebas', 'plan'] as const;
export type Puntuada = (typeof IMPACTO)[number] | (typeof EXPOSICION)[number];
export type Control = (typeof CONTROLES)[number];
/** Sí, a medias o no. */
export type Puesto = 1 | 0.5 | 0;

/** Zonas en las que la ley tiene algo que decir. */
export type Zona = 'prohibido' | 'regulado' | 'transparencia' | 'por_aclarar';

export type Respuestas = {
  zonas: Zona[];
  puntuadas: Record<Puntuada, Grado | NoSe>;
  controles: Record<Control, Puesto | NoSe>;
};

export type Terreno = 'prado' | 'dunas' | 'montana' | 'dragones';

export type Cuenta = {
  impacto: number;
  exposicion: number;
  controles: number;
  partida: number;
  /** El daño o los datos más delicados no dejan bajar de aquí. */
  suelo: boolean;
  /** De 0 a 100, sin decimales. */
  total: number;
};

export type Cambio = { pregunta: Puntuada; a: Grado } | { pregunta: Control; a: 1 };
export type MedidaId = `${Puntuada | Control}`;
export type Medida = {
  id: MedidaId;
  cambio: Cambio;
  /** Cuánto baja el total si solo se aplica esta. */
  baja: number;
};

export type Resultado = {
  cuenta: Cuenta;
  terreno: Terreno;
  /** El terreno lo ha subido la ley, no la cuenta. */
  porLey: boolean;
  /** Dónde cae en el mapa, de 0 a 100. */
  posicion: number;
  dudas: number;
  /** Con demasiadas dudas, el número no es de fiar. */
  niebla: boolean;
  /** Entre qué valores estaría si se aclararan las dudas. */
  intervalo?: [number, number];
  medidas: Medida[];
};
