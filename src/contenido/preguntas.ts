import type { Control, Grado, MedidaId, NoSe, Puesto, Puntuada, Zona } from '../motor/index.ts';

export type OpcionZona = { id: string; texto: string; zona?: Zona };
export const ZONAS: { titulo: string; ayuda: string; opciones: OpcionZona[] } = {
  titulo: '¿Se mete en alguno de estos sitios?',
  ayuda: 'Marca todos los que toque. Esto no puntúa: decide si hay que hablar con alguien antes.',
  opciones: [
    { id: 'publico', texto: 'Habla con clientes o publica lo que genera', zona: 'transparencia' },
    { id: 'empleo', texto: 'Ayuda a contratar, evaluar, vigilar o despedir', zona: 'regulado' },
    {
      id: 'acceso',
      texto: 'Ayuda a decidir quién recibe un crédito, un seguro, una plaza o una ayuda',
      zona: 'regulado',
    },
    {
      id: 'cuerpo',
      texto: 'Reconoce a personas por la cara, la voz o el cuerpo',
      zona: 'regulado',
    },
    {
      id: 'critico',
      texto: 'Controla luz, agua, tráfico o máquinas que pueden hacer daño',
      zona: 'regulado',
    },
    {
      id: 'emociones',
      texto: 'Deduce cómo se siente la gente en el trabajo o en clase',
      zona: 'prohibido',
    },
    {
      id: 'manipula',
      texto: 'Puntúa a personas por su conducta, las manipula o se aprovecha de su situación',
      zona: 'prohibido',
    },
    { id: 'duda', texto: 'No lo tengo claro', zona: 'por_aclarar' },
  ],
};

type Base = { titulo: string; ayuda: string; corto: string };
export type PreguntaPuntuada = Base & { id: Puntuada; opciones: [Grado, string][] };
export type PreguntaControl = Base & { id: Control };

export const PUNTUADAS: PreguntaPuntuada[] = [
  {
    id: 'dano',
    corto: 'Lo peor que puede pasar',
    titulo: 'Si se equivoca, ¿qué es lo peor que puede pasar?',
    ayuda: 'Lo peor razonable, no el fin del mundo.',
    opciones: [
      [0, 'Se repite y ya está'],
      [1, 'Se pierde tiempo'],
      [2, 'Cuesta dinero o reputación, pero tiene arreglo'],
      [3, 'Cuesta un dinero que no vuelve, o perjudica el empleo o los derechos de alguien'],
      [4, 'Afecta a la salud, la seguridad o la libertad de alguien'],
    ],
  },
  {
    id: 'alcance',
    corto: 'A quién alcanza',
    titulo: '¿A quién le llega ese error?',
    ayuda: 'Piensa en quien lo sufre, no en quien usa la herramienta.',
    opciones: [
      [0, 'Solo a mí'],
      [1, 'A mi equipo'],
      [2, 'A toda la plantilla o a algunos clientes'],
      [3, 'A mucha gente de fuera'],
      [4, 'A menores o a personas en situación vulnerable'],
    ],
  },
  {
    id: 'datos',
    corto: 'Datos que recibe',
    titulo: '¿Qué datos le das?',
    ayuda: 'Cuenta el más delicado, aunque solo sea uno.',
    opciones: [
      [0, 'Públicos o inventados'],
      [1, 'Internos, sin importancia'],
      [2, 'Confidenciales de la empresa'],
      [3, 'Personales: nombres, correos, nóminas'],
      [4, 'Salud, biometría, ideología o contraseñas'],
    ],
  },
  {
    id: 'autonomia',
    corto: 'Cuánto hace sola',
    titulo: '¿Cuánto hace sola?',
    ayuda: 'Sugerir un correo y enviarlo son dos cosas muy distintas.',
    opciones: [
      [0, 'Da ideas y el trabajo lo hago yo'],
      [1, 'Una persona revisa todo antes de usarlo'],
      [2, 'Se revisa una muestra'],
      [3, 'Actúa y se mira después'],
      [4, 'Actúa y no lo mira nadie'],
    ],
  },
  {
    id: 'deteccion',
    corto: 'Cómo se detecta un fallo',
    titulo: '¿Cómo te enteras de que ha fallado?',
    ayuda: 'Una respuesta equivocada y bien escrita no parece equivocada.',
    opciones: [
      [0, 'Salta una comprobación automática'],
      [1, 'Se ve a simple vista'],
      [2, 'Hay que buscarlo'],
      [3, 'Cuando alguien se queja'],
      [4, 'Probablemente no me entero'],
    ],
  },
  {
    id: 'herramienta',
    corto: 'Qué herramienta es',
    titulo: '¿Con qué herramienta?',
    ayuda: 'Importa quién ha leído el contrato, no la marca.',
    opciones: [
      [0, 'Aprobada por la empresa y con contrato'],
      [1, 'De pago, pero nadie la ha evaluado'],
      [2, 'Gratuita, con el correo de la empresa'],
      [3, 'La de siempre, en mi cuenta personal'],
      [4, 'Cada uno usa la que quiere'],
    ],
  },
];

export const CONTROL: PreguntaControl[] = [
  {
    id: 'freno',
    corto: 'Alguien puede pararla',
    titulo: '¿Hay alguien que pueda pararla?',
    ayuda: 'Con nombre, tiempo y permiso. «El departamento» no es alguien.',
  },
  {
    id: 'pruebas',
    corto: 'Probada con casos propios',
    titulo: '¿La has probado con casos tuyos?',
    ayuda: 'Casos reales, incluidos los raros. Y otra vez cuando cambie el modelo.',
  },
  {
    id: 'plan',
    corto: 'Plan para cuando falle',
    titulo: '¿Hay un plan para el día que falle?',
    ayuda: 'Cómo se para, a quién se avisa y cómo se sigue a mano.',
  },
];
export const OPCIONES_CONTROL: [Puesto, string][] = [
  [1, 'Sí'],
  [0.5, 'A medias'],
  [0, 'No'],
];
export const NO_SE: [NoSe, string] = ['no_se', 'No lo sé'];

/** Qué hacer el lunes por la mañana. */
export const MEDIDAS: Record<MedidaId, { que: string; como: string } | undefined> = {
  dano: undefined,
  alcance: undefined,
  autonomia: {
    que: 'Que una persona lo apruebe antes de que tenga efecto',
    como: 'La IA propone y prepara. El último botón lo pulsa alguien que ha mirado.',
  },
  deteccion: {
    que: 'Buscar los fallos en vez de esperarlos',
    como: 'Escribe qué cuenta como fallo y revisa una muestra cada semana.',
  },
  herramienta: {
    que: 'Pasarlo a una herramienta aprobada y con contrato',
    como: 'Comprueba qué hace el proveedor con los datos, dónde y durante cuánto tiempo.',
  },
  datos: {
    que: 'Darle menos datos',
    como: 'Quita nombres y todo lo que no cambie la respuesta. Si no lo necesita, no lo recibe.',
  },
  freno: {
    que: 'Nombrar a quien puede pararla',
    como: 'Una persona, con permiso para hacerlo sin pedir reunión.',
  },
  pruebas: {
    que: 'Probarla con 30 casos tuyos',
    como: 'Incluye los raros, apunta los aciertos y repítelo cuando cambie el modelo.',
  },
  plan: {
    que: 'Escribir en una página qué hacer si falla',
    como: 'Cómo se apaga, a quién se avisa y cómo se trabaja mientras tanto.',
  },
};
