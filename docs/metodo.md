# El método

## La cuenta

Cada respuesta vale de 0 a 4. «No lo sé» vale 3.

1. **Impacto** = (0,6 × la peor + 0,4 × la media) ÷ 4, con lo peor que puede pasar, a quién alcanza y qué datos hay.
2. **Exposición** = (0,40 × cuánto hace sola + 0,35 × cómo se detecta un fallo + 0,25 × qué herramienta es) ÷ 4.
3. **Partida** = 100 × impacto × (0,4 + 0,6 × exposición).
4. **Total** = partida × (1 − 0,5 × controles). Los controles son: alguien que pueda pararla (0,40), pruebas (0,35) y un plan (0,25).
5. Con daño grave o datos muy delicados, el total no baja de 20.

| Total    | Terreno           |
| -------- | ----------------- |
| 0 a 19   | Prado             |
| 20 a 39  | Dunas             |
| 40 a 59  | Montaña           |
| 60 a 100 | Aquí hay dragones |

- **Lo que puede estar regulado** no baja de Montaña.
- **Lo que puede estar prohibido** no se puntúa.
- **Con tres dudas o más** hay niebla: se enseña el intervalo posible y nunca sale Prado.

## Ejemplos

| Uso                                    | Total | Terreno           |
| -------------------------------------- | ----- | ----------------- |
| Resumir las actas de mi equipo         | 8     | Prado             |
| Un chat para clientes                  | 36    | Dunas             |
| Una primera criba de currículos        | 46    | Montaña           |
| Un agente que paga facturas            | 52    | Montaña           |
| Un informe médico en una cuenta propia | 73    | Aquí hay dragones |

## Qué solidez tiene

- En las 421.875 combinaciones posibles sin dudas, empeorar una respuesta nunca baja el total y mejorar un control nunca lo sube.
- Separar impacto, exposición y controles es lo habitual en un análisis de riesgos. **Los pesos y los cortes son un criterio propio.**
- Falta contrastarlos con otras personas: ver [contraste.md](contraste.md).

## Diferencias con el primer funcional

Pasa de 16 preguntas a 10. Salen la frecuencia, el registro, la formación y las preguntas legales detalladas. Si el daño tiene arreglo ya no se pregunta aparte: está en «lo peor que puede pasar». Lo legal queda en un aviso con enlace al artículo, sin clasificar ni dar plazos.
