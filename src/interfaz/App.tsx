import { useEffect, useRef, useState } from 'react';
import { EJEMPLOS } from '../contenido/ejemplos.ts';
import { CONTROL, NO_SE, OPCIONES_CONTROL, PUNTUADAS, ZONAS } from '../contenido/preguntas.ts';
import { ENLACE_LEY, LEGAL_REVISADO } from '../contenido/textos.ts';
import type { NoSe, Respuestas, Zona } from '../motor/index.ts';
import { Mapa } from './Mapa.tsx';
import { Metodo } from './Metodo.tsx';
import { Resultado } from './Resultado.tsx';

/** Lo que se lleva contestado. Vive en memoria: al cerrar la página, desaparece. */
type Borrador = { zonas: string[]; valores: Record<string, number | NoSe> };
const VACIO: Borrador = { zonas: [], valores: {} };
const PREGUNTAS = [...PUNTUADAS, ...CONTROL];
const TOTAL = PREGUNTAS.length + 1;

type Pantalla =
  | { tipo: 'entrada' }
  /** `volver`: se corrige una respuesta suelta y se vuelve al resultado. */
  | { tipo: 'pregunta'; n: number; volver?: boolean }
  | { tipo: 'resultado'; respuestas: Respuestas; ejemplo?: string };

const cerrar = ({ zonas, valores }: Borrador): Respuestas => ({
  zonas: [
    ...new Set(
      ZONAS.opciones.flatMap((o): Zona[] => (zonas.includes(o.id) && o.zona ? [o.zona] : [])),
    ),
  ],
  puntuadas: Object.fromEntries(
    PUNTUADAS.map((p) => [p.id, valores[p.id] ?? 'no_se']),
  ) as Respuestas['puntuadas'],
  controles: Object.fromEntries(
    CONTROL.map((p) => [p.id, valores[p.id] ?? 'no_se']),
  ) as Respuestas['controles'],
});

export function App() {
  const [pantalla, setPantalla] = useState<Pantalla>({ tipo: 'entrada' });
  const [borrador, setBorrador] = useState(VACIO);
  const principal = useRef<HTMLElement>(null);
  const primera = useRef(true);

  // Al cambiar de pantalla, el foco va a su título: quien no ve la pantalla se entera del cambio.
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    scrollTo(0, 0);
    principal.current?.querySelector<HTMLElement>('[data-titulo]')?.focus({ preventScroll: true });
  }, [pantalla]);

  const ir = (n: number, b: Borrador = borrador) => {
    if (n < 0) setPantalla({ tipo: 'entrada' });
    else if (n >= TOTAL) setPantalla({ tipo: 'resultado', respuestas: cerrar(b) });
    else setPantalla({ tipo: 'pregunta', n });
  };
  const volver = pantalla.tipo === 'pregunta' && pantalla.volver;
  const responder = (n: number, id: string, valor: number | NoSe) => {
    const b = { ...borrador, valores: { ...borrador.valores, [id]: valor } };
    setBorrador(b);
    ir(volver ? TOTAL : n + 1, b);
  };
  // «zonas» no está en la lista: su índice es -1 y lleva a la pregunta cero.
  /** Una línea roja termina el recorrido: no hay puntuación que la compense. */
  const seguirZonas = () => ir(volver || cerrar(borrador).zonas.includes('prohibido') ? TOTAL : 1);
  const cambiar = (id: string) =>
    setPantalla({
      tipo: 'pregunta',
      n: PREGUNTAS.findIndex((p) => p.id === id) + 1,
      volver: true,
    });
  const empezar = () => {
    setBorrador(VACIO);
    ir(0, VACIO);
  };

  return (
    <>
      <header className="cabecera">
        <a href="https://rubenantolin.com">rubenantolin.com</a>
      </header>
      <main ref={principal}>
        {pantalla.tipo === 'entrada' && (
          <Entrada
            empezar={empezar}
            ejemplo={(id) => {
              const e = EJEMPLOS.find((x) => x.id === id);
              if (e)
                setPantalla({ tipo: 'resultado', respuestas: e.respuestas, ejemplo: e.nombre });
            }}
          />
        )}
        {pantalla.tipo === 'pregunta' && pantalla.n === 0 && (
          <Zonas
            marcadas={borrador.zonas}
            marcar={(zonas) => setBorrador({ ...borrador, zonas })}
            atras={() => ir(volver ? TOTAL : -1)}
            seguir={seguirZonas}
          />
        )}
        {pantalla.tipo === 'pregunta' && pantalla.n > 0 && (
          <Pregunta
            key={pantalla.n}
            n={pantalla.n}
            elegida={borrador.valores[PREGUNTAS[pantalla.n - 1]?.id ?? '']}
            responder={responder}
            atras={() => ir(volver ? TOTAL : pantalla.n - 1)}
          />
        )}
        {pantalla.tipo === 'resultado' && (
          <Resultado
            key={pantalla.ejemplo}
            respuestas={pantalla.respuestas}
            ejemplo={pantalla.ejemplo}
            empezar={empezar}
            cambiar={pantalla.ejemplo ? undefined : cambiar}
          />
        )}
      </main>
      <footer className="pie">
        <p>
          Esto orienta. No es una auditoría ni asesoramiento jurídico. Es un proyecto personal de
          Rubén Antolín, no la opinión de ninguna empresa.
        </p>
        <p>
          Avisos legales revisados el {LEGAL_REVISADO} con el{' '}
          <a href={ENLACE_LEY}>Reglamento europeo de IA</a>.
        </p>
      </footer>
    </>
  );
}

function Entrada({ empezar, ejemplo }: { empezar: () => void; ejemplo: (id: string) => void }) {
  return (
    <>
      <section className="portada">
        <div className="ancho">
          <h1 data-titulo tabIndex={-1}>
            ¿Cuánto riesgo tiene lo que haces con la IA?
          </h1>
          <p className="entradilla">
            Piensa en un uso concreto. No en «usar IA», sino en «usarla para resumir actas». Diez
            preguntas, una cuenta que puedes revisar y qué hacer para bajar el riesgo.
          </p>
          <button className="principal" onClick={empezar}>
            Empezar
          </button>
          <p className="menuda">Dos minutos. Tus respuestas no salen de este navegador.</p>
        </div>
        <Mapa descripcion="Mapa de hexágonos sin explorar, de un prado a un mar con dragones" />
      </section>
      <section className="ancho bloque">
        <h2>O mira cómo salen otros</h2>
        <ul className="ejemplos">
          {EJEMPLOS.slice(0, 3).map((e) => (
            <li key={e.id}>
              <button onClick={() => ejemplo(e.id)}>{e.nombre}</button>
            </li>
          ))}
        </ul>
        <Metodo />
      </section>
    </>
  );
}

const Paso = ({ n }: { n: number }) => (
  <div className="paso">
    <p>
      Pregunta {n + 1} de {TOTAL}
    </p>
    <progress value={n} max={TOTAL} aria-hidden="true" />
  </div>
);

function Zonas({
  marcadas,
  marcar,
  atras,
  seguir,
}: {
  marcadas: string[];
  marcar: (ids: string[]) => void;
  atras: () => void;
  seguir: () => void;
}) {
  return (
    <section className="ancho">
      <div className="pregunta">
        <Paso n={0} />
        <fieldset aria-describedby="ayuda">
          <legend data-titulo tabIndex={-1}>
            {ZONAS.titulo}
          </legend>
          <p id="ayuda">{ZONAS.ayuda}</p>
          {ZONAS.opciones.map((o) => (
            <label key={o.id} className="opcion">
              <input
                type="checkbox"
                checked={marcadas.includes(o.id)}
                onChange={(e) =>
                  marcar(
                    e.target.checked ? [...marcadas, o.id] : marcadas.filter((x) => x !== o.id),
                  )
                }
              />
              <span>{o.texto}</span>
            </label>
          ))}
        </fieldset>
        <div className="fila">
          <button className="principal" onClick={seguir}>
            {marcadas.length ? 'Seguir' : 'Ninguno, seguir'}
          </button>
          <button className="enlace" onClick={atras}>
            Atrás
          </button>
        </div>
      </div>
    </section>
  );
}

function Pregunta({
  n,
  elegida,
  responder,
  atras,
}: {
  n: number;
  elegida: number | NoSe | undefined;
  responder: (n: number, id: string, valor: number | NoSe) => void;
  atras: () => void;
}) {
  const p = PREGUNTAS[n - 1];
  if (!p) return null;
  const opciones: [number | NoSe, string][] = [
    ...('opciones' in p ? p.opciones : OPCIONES_CONTROL),
    NO_SE,
  ];
  return (
    <section className="ancho" aria-labelledby="titulo">
      <div className="pregunta">
        <Paso n={n} />
        <h1 id="titulo" data-titulo tabIndex={-1}>
          {p.titulo}
        </h1>
        <p>{p.ayuda}</p>
        <ul>
          {opciones.map(([valor, texto]) => (
            <li key={valor}>
              <button
                className="opcion"
                aria-pressed={elegida === valor}
                onClick={() => responder(n, p.id, valor)}
              >
                {texto}
              </button>
            </li>
          ))}
        </ul>
        <button className="enlace" onClick={atras}>
          Atrás
        </button>
      </div>
    </section>
  );
}
