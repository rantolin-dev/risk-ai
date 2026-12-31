import { CORTES, PESOS } from '../motor/index.ts';
import { TERRENO } from '../contenido/textos.ts';

const tanto = (x: number) => `${Math.round(x * 100)} %`;

export function Metodo() {
  const { exposicion: e, controles: c } = PESOS;
  return (
    <details>
      <summary>Cómo se hace la cuenta</summary>
      <ol className="metodo">
        <li>
          <strong>Impacto.</strong> Lo peor que puede pasar, a quién le llega y qué datos hay. La
          peor de las tres respuestas pesa un {tanto(PESOS.peor)} y la media, el resto: un daño
          grave no se diluye entre respuestas buenas.
        </li>
        <li>
          <strong>Exposición.</strong> Cuánto hace sola ({tanto(e.autonomia)}), cómo se detecta un
          fallo ({tanto(e.deteccion)}) y qué herramienta es ({tanto(e.herramienta)}).
        </li>
        <li>
          <strong>Riesgo de partida.</strong> Impacto × ({tanto(PESOS.fijo)} fijo +{' '}
          {tanto(1 - PESOS.fijo)} según la exposición).
        </li>
        <li>
          <strong>Controles.</strong> Alguien que pueda pararla ({tanto(c.freno)}), pruebas (
          {tanto(c.pruebas)}) y un plan ({tanto(c.plan)}). Restan como mucho la mitad, porque nadie
          comprueba que sean verdad.
        </li>
        <li>
          <strong>Dudas.</strong> «No lo sé» cuenta como una respuesta mala, sin llegar a la peor.
        </li>
      </ol>
      <p>
        Los terrenos cambian en {CORTES.dunas}, {CORTES.montana} y {CORTES.dragones} puntos:{' '}
        {Object.values(TERRENO)
          .map((t) => t.nombre)
          .join(', ')}
        . Separar impacto, exposición y controles es lo habitual en un análisis de riesgos. Los
        pesos y los cortes son un criterio propio.
      </p>
    </details>
  );
}
