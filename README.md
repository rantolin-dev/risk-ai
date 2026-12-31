# ¿Cuánto riesgo tiene lo que haces con la IA?

Diez preguntas sobre un uso concreto de la IA. Al final sabes dónde estás en el mapa, de dónde sale el número y qué hacer para bajarlo. Marcas una medida y ves cómo te mueves.

Orienta. No es una auditoría ni asesoramiento jurídico.

## Ideas que sostienen el diseño

- **Se puntúa un uso, no una herramienta.** «Usar IA» no tiene riesgo; «usarla para cribar currículos», sí.
- **La cuenta está a la vista.** Cada respuesta, cada peso y cada operación se pueden revisar.
- **Las medidas no prometen de más.** Lo que baja cada una sale de repetir la cuenta con ese cambio.
- **La ley avisa, no puntúa.** Una buena puntuación nunca tapa un problema legal.
- **Nada sale del navegador.** Sin servidor, sin IA y sin guardar respuestas.

## Probarla

Hace falta Node 22.18 o posterior y pnpm 12.

```bash
pnpm install
pnpm dev         # en local
pnpm comprobar   # secretos, tipos, estilo y pruebas
pnpm pantalla    # recorrido completo con el teclado en un navegador
```

## Despliegue

Cada subida a `main` la publica Cloudflare Workers Builds en `riesgo-ia.rubenantolin.com`, con `pnpm build` como compilación y `npx wrangler deploy` como despliegue. El Worker debe llamarse `risk-ai`, igual que en `wrangler.jsonc`.

## Estructura

```
src/motor/       la cuenta: funciones puras, sin pantalla
src/contenido/   preguntas, medidas, textos y ejemplos
src/interfaz/    pantalla en React; no calcula nada
docs/            el método y el contraste pendiente
```

## Autor

Rubén Antolín · [rubenantolin.com](https://rubenantolin.com)

El código se puede leer, pero de momento no tiene licencia de uso.
