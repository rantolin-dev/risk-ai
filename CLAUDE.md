# Calculadora de riesgo de uso de IA

Todo en español: código de dominio, textos, commits y documentos.

- No se sube nada privado: claves, correos, rutas de equipos ni casos reales. `pnpm secretos` debe pasar siempre.
- Cambiar una pregunta, un peso o un corte es cambiar el método: lo aprueba Rubén y se actualiza `docs/metodo.md`.
- `src/motor` es puro: sin DOM, red, `Date` ni `Math.random`. La interfaz no calcula nada.
- Los textos no inventan experiencias ni opiniones de Rubén.
- Los avisos legales usan «puede»: esto orienta, no dictamina. Al revisarlos se cambia `LEGAL_REVISADO`.
- El aspecto sigue la guía de su web: petróleo, coral, Chakra Petch, siempre en claro.
- Obligatorio antes de cada commit: `pnpm comprobar`. Si se toca `src/interfaz`, también `pnpm pantalla`.
