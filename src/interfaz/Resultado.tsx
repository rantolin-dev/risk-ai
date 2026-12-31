import { useState } from 'react';
import { CONTROL, MEDIDAS, NO_SE, OPCIONES_CONTROL, PUNTUADAS } from '../contenido/preguntas.ts';
import { AVISO, ENLACE_LEY, FUERA, NIEBLA, TERRENO } from '../contenido/textos.ts';
import {
  aplicar,
  CORTES,
  evaluar,
  type MedidaId,
  type Respuestas,
  type Resultado as Evaluado,
  type Zona,
} from '../motor/index.ts';
import { Mapa, Regla } from './Mapa.tsx';
import { Metodo } from './Metodo.tsx';

const ORDEN: Zona[] = ['prohibido', 'regulado', 'por_aclarar', 'transparencia'];
const enMarco = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

type Props = {
  respuestas: Respuestas;
  ejemplo: string | undefined;
  empezar: () => void;
  /** Vuelve a una pregunta. Los ejemplos no se cambian. */
  cambiar: ((id: string) => void) | undefined;
};

export function Resultado({ respuestas, ejemplo, empezar, cambiar }: Props) {
  const [puestas, setPuestas] = useState<MedidaId[]>([]);
  const [copiado, setCopiado] = useState('');
  const prohibido = respuestas.zonas.includes('prohibido');
  const base = evaluar(respuestas);
  const cambios = base.medidas.filter((m) => puestas.includes(m.id)).map((m) => m.cambio);
  const ahora = evaluar(aplicar(respuestas, cambios));
  const t = TERRENO[ahora.terreno];
  const todas = puestas.length === base.medidas.length;
  const zonas = ORDEN.filter((z) => respuestas.zonas.includes(z));

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(resumen(respuestas, base, ahora, puestas, ejemplo));
      setCopiado('Copiado.');
    } catch {
      setCopiado('No se ha podido copiar.');
    }
  };
  const acciones = (
    <div className="fila acciones">
      <button onClick={() => void copiar()}>Copiar resumen</button>
      {!enMarco && <button onClick={() => print()}>Imprimir</button>}
      <button onClick={empezar}>{ejemplo ? 'Probar con el mío' : 'Empezar otro'}</button>
      <p role="status">{copiado}</p>
    </div>
  );

  if (prohibido) {
    return (
      <>
        <section className="portada resultado">
          <div className="ancho">
            <h1 data-titulo tabIndex={-1}>
              {FUERA.nombre}
            </h1>
            <p className="lectura">{FUERA.lectura}</p>
            <p>{FUERA.frase}</p>
          </div>
        </section>
        <section className="ancho bloque">
          <Avisos zonas={zonas} />
          {acciones}
        </section>
      </>
    );
  }
  return (
    <>
      <section className="portada resultado">
        <div className="ancho cifras">
          <div>
            {ejemplo && <p className="menuda">Ejemplo: {ejemplo.toLowerCase()}</p>}
            <h1 data-titulo tabIndex={-1}>
              {ahora.niebla ? 'Mapa con niebla' : t.nombre}
            </h1>
            <p className="lectura">
              {ahora.niebla ? `Parece «${t.nombre}», pero faltan respuestas` : t.lectura}
            </p>
          </div>
          <p className="total">
            <strong>{ahora.cuenta.total}</strong> de 100
          </p>
          <p className="frase">
            {ahora.niebla ? NIEBLA : t.frase}
            {ahora.intervalo &&
              ` Según cómo se aclaren tus dudas, saldrá entre ${ahora.intervalo[0]} y ${ahora.intervalo[1]}.`}
          </p>
        </div>
        <Mapa
          posicion={ahora.posicion}
          antes={base.posicion}
          niebla={ahora.niebla}
          descripcion={`Mapa del riesgo, de prado a dragones. Estás en ${t.nombre}, con ${ahora.cuenta.total} puntos de 100.`}
        />
      </section>
      <div className="ancho bloque dos">
        {zonas.length > 0 && (
          <section className="legal" aria-labelledby="t-ojo">
            <h2 id="t-ojo">Antes que nada</h2>
            <Avisos zonas={zonas} />
            {ahora.porLey && (
              <p>
                La cuenta da {ahora.cuenta.total}, pero de Montaña no baja: aquí manda la ley, no la
                puntuación.
              </p>
            )}
          </section>
        )}
        <section aria-labelledby="t-medidas">
          <h2 id="t-medidas">Qué hacer para bajarlo</h2>
          {base.medidas.length ? (
            <>
              <p>Marca lo que estés dispuesto a hacer y mira cómo te mueves por el mapa.</p>
              <div>
                <ul className="medidas">
                  {base.medidas.map((m) => {
                    const texto = MEDIDAS[m.id];
                    return (
                      texto && (
                        <li key={m.id}>
                          <label className="opcion">
                            <input
                              type="checkbox"
                              checked={puestas.includes(m.id)}
                              onChange={(e) =>
                                setPuestas(
                                  e.target.checked
                                    ? [...puestas, m.id]
                                    : puestas.filter((x) => x !== m.id),
                                )
                              }
                            />
                            <span>
                              <strong>{texto.que}</strong>
                              {texto.como}
                            </span>
                            <b>−{m.baja}</b>
                          </label>
                        </li>
                      )
                    );
                  })}
                </ul>
                <div className="saldo">
                  <Regla posicion={ahora.posicion} antes={base.posicion} />
                  <p role="status">
                    {puestas.length ? `De ${base.cuenta.total} a ` : 'Ahora: '}
                    <strong>{ahora.cuenta.total}</strong>, {t.nombre}
                  </p>
                  <button
                    className="enlace"
                    onClick={() => setPuestas(todas ? [] : base.medidas.map((m) => m.id))}
                  >
                    {todas ? 'Quitar todas' : 'Marcar todas'}
                  </button>
                </div>
              </div>
              <p className="menuda">
                {todas && ahora.cuenta.total >= CORTES.montana
                  ? `Ni con todo sale de «${t.nombre}». No faltan controles: sobra riesgo. Prueba con otros datos, menos gente afectada o un uso más pequeño.`
                  : 'Cada número es lo que baja esa medida por sí sola. Juntas no suman igual.'}
              </p>
            </>
          ) : (
            <p>Poco más puedes hacer. Vuelve a mirarlo si cambian los datos o la herramienta.</p>
          )}
        </section>
        <Cuentas respuestas={respuestas} base={base} cambiar={cambiar} />
        {acciones}
      </div>
    </>
  );
}

const Avisos = ({ zonas }: { zonas: Zona[] }) => (
  <>
    {zonas.map((z) => (
      <div key={z} className="aviso">
        <h3>{AVISO[z].titulo}</h3>
        <p>
          {AVISO[z].texto} <a href={ENLACE_LEY}>{AVISO[z].fuente}</a>
        </p>
      </div>
    ))}
  </>
);

const ZONA: Record<Zona, string> = {
  prohibido: 'Algo que puede estar prohibido',
  regulado: 'Algo que puede estar regulado',
  transparencia: 'Clientes o público',
  por_aclarar: 'No está claro',
};
const texto = (opciones: readonly (readonly [unknown, string])[], v: unknown) =>
  [...opciones, NO_SE].find(([x]) => x === v)?.[1] ?? '';

function Cuentas({
  respuestas,
  base,
  cambiar,
}: {
  respuestas: Respuestas;
  base: Evaluado;
  cambiar: Props['cambiar'];
}) {
  const boton = (id: string, corto: string) =>
    cambiar && (
      <dd>
        <button className="enlace" onClick={() => cambiar(id)} aria-label={`Cambiar: ${corto}`}>
          Cambiar
        </button>
      </dd>
    );
  const puntos = (v: number | string) => (v === 'no_se' ? 'cuenta como 3 de 4' : `${v} de 4`);
  const { impacto, exposicion, controles, partida, suelo, total } = base.cuenta;
  const n = (x: number) => x.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  return (
    <section aria-labelledby="t-cuenta">
      <h2 id="t-cuenta">De dónde sale</h2>
      <dl className="respuestas">
        <div>
          <dt>Dónde se mete</dt>
          <dd>
            {respuestas.zonas.length
              ? respuestas.zonas.map((z) => ZONA[z]).join(', ')
              : 'En nada delicado'}
          </dd>
          {boton('zonas', 'Dónde se mete')}
        </div>
        {PUNTUADAS.map((p) => (
          <div key={p.id}>
            <dt>{p.corto}</dt>
            <dd>
              {texto(p.opciones, respuestas.puntuadas[p.id])}{' '}
              <small>({puntos(respuestas.puntuadas[p.id])})</small>
            </dd>
            {boton(p.id, p.corto)}
          </div>
        ))}
        {CONTROL.map((p) => (
          <div key={p.id}>
            <dt>{p.corto}</dt>
            <dd>{texto(OPCIONES_CONTROL, respuestas.controles[p.id])}</dd>
            {boton(p.id, p.corto)}
          </div>
        ))}
      </dl>
      <p>
        Impacto {n(impacto)} y exposición {n(exposicion)}, sobre 1, dan un riesgo de partida de{' '}
        {Math.round(partida)}. Tus controles, {n(controles)} sobre 1, lo dejan en {total}.
        {suelo && ' No baja de 20 porque el daño posible o los datos son de los más delicados.'}
      </p>
      <Metodo />
    </section>
  );
}

function resumen(
  r: Respuestas,
  base: Evaluado,
  ahora: Evaluado,
  puestas: MedidaId[],
  ejemplo: string | undefined,
): string {
  const prohibido = r.zonas.includes('prohibido');
  const medida = (id: MedidaId) => `- ${MEDIDAS[id]?.que}`;
  const resto = base.medidas.filter((m) => !puestas.includes(m.id));
  return [
    '¿Cuánto riesgo tiene lo que haces con la IA?',
    ...(ejemplo ? [`Uso: ${ejemplo.toLowerCase()}`] : []),
    prohibido
      ? `Resultado: ${FUERA.nombre}. ${FUERA.lectura}.`
      : base.niebla
        ? `Resultado: mapa con niebla. De momento, ${base.cuenta.total} de 100. ${NIEBLA}`
        : `Resultado: ${TERRENO[base.terreno].nombre}, ${base.cuenta.total} de 100. ${TERRENO[base.terreno].lectura}.`,
    ...(!prohibido && puestas.length
      ? [
          '',
          `Con estas medidas: ${TERRENO[ahora.terreno].nombre}, ${ahora.cuenta.total} de 100`,
          ...puestas.map(medida),
        ]
      : []),
    ...(!prohibido && resto.length ? ['', 'Pendiente:', ...resto.map((m) => medida(m.id))] : []),
    ...(r.zonas.length
      ? ['', 'Avisos:', ...r.zonas.map((z) => `- ${AVISO[z].titulo} (${AVISO[z].fuente})`)]
      : []),
    '',
    'Orienta, no es una auditoría ni asesoramiento jurídico. rubenantolin.com',
  ].join('\n');
}
