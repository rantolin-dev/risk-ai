import type { Terreno, Zona } from '../motor/index.ts';

export const TERRENO: Record<Terreno, { nombre: string; lectura: string; frase: string }> = {
  prado: {
    nombre: 'Prado',
    lectura: 'Adelante, con sentido común',
    frase: 'Hierba alta y pocas sorpresas. Sigue, pero no dejes de mirar por dónde pisas.',
  },
  dunas: {
    nombre: 'Dunas',
    lectura: 'Se puede, si arreglas lo señalado',
    frase: 'Se puede cruzar. Lleva agua, un plan y a alguien que sepa volver.',
  },
  montana: {
    nombre: 'Montaña',
    lectura: 'No sin un plan y un responsable',
    frase: 'Se sube con cuerda y con responsable. Si falta alguno de los dos, todavía no.',
  },
  dragones: {
    nombre: 'Aquí hay dragones',
    lectura: 'Para y rediséñalo',
    frase: 'Para aquí. El riesgo es alto aunque la herramienta funcione bien.',
  },
};
export const NIEBLA = 'Hay demasiados «no lo sé» para fiarse del número. Empieza por despejarlos.';
export const FUERA = {
  nombre: 'Fuera del mapa',
  lectura: 'No sigas sin consultarlo',
  frase:
    'La ley europea prohíbe usos como este, con muy pocas excepciones. Aquí no hay puntuación que valga: no lo pongas en marcha y háblalo con un especialista.',
};

/** Reglamento (UE) 2024/1689, con los cambios del Reglamento (UE) 2026/1744. */
const LEY = 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:02024R1689-20260727';
export const LEGAL_REVISADO = '31 de diciembre de 2026';
export const AVISO: Record<Zona, { titulo: string; texto: string; fuente: string }> = {
  prohibido: {
    titulo: 'Puede estar prohibido',
    texto: 'Se parece a las prácticas que el Reglamento europeo de IA no permite.',
    fuente: 'Artículo 5',
  },
  regulado: {
    titulo: 'Puede estar regulado como alto riesgo',
    texto:
      'Ayudar a decidir sobre personas o manejar algo crítico suele traer obligaciones propias. Consúltalo antes de ponerlo en marcha.',
    fuente: 'Artículo 6 y anexo III',
  },
  transparencia: {
    titulo: 'Puede que tengas que avisar de que es IA',
    texto:
      'Quien habla con una IA tiene que saberlo, y algunos contenidos generados deben ir etiquetados.',
    fuente: 'Artículo 50',
  },
  por_aclarar: {
    titulo: 'Aclara primero para qué se usa',
    texto:
      'Si no está claro dónde se mete, tampoco lo está qué normas le tocan. Descríbelo en una frase y vuelve.',
    fuente: 'Artículos 5 y 6',
  },
};
export const ENLACE_LEY = LEY;
