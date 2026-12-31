/** `pnpm pantalla`: recorre la calculadora con el teclado. Con `--fotos carpeta` guarda capturas. */
import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { preview } from 'vite';

const servidor = await preview({ preview: { port: 4518, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4518/';
const fotos = process.argv.includes('--fotos')
  ? process.argv[process.argv.indexOf('--fotos') + 1]
  : undefined;
const navegador = await chromium.launch();

async function pulsar(page: Page, nombre: string | RegExp, rol: 'button' | 'checkbox' = 'button') {
  const control = page.getByRole(rol, { name: nombre }).first();
  await control.waitFor({ timeout: 3000 });
  for (let i = 0; i < 60; i++) {
    if (await control.evaluate((b) => b === document.activeElement)) {
      await page.keyboard.press(rol === 'button' ? 'Enter' : 'Space');
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error(`No se llega con el teclado a «${String(nombre)}»`);
}
const revisar = async (page: Page, nombre: string) => {
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(sobra <= 0, `${nombre}: se desplaza ${sobra} px de lado`);
  await page.waitForTimeout(600);
  if (fotos) await page.screenshot({ path: `${fotos}/${nombre}.png`, fullPage: true });
};
const total = (page: Page) => page.locator('.total strong').innerText();

try {
  for (const ancho of [360, 390, 768, 1280]) {
    const contexto = await navegador.newContext({
      viewport: { width: ancho, height: 820 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await contexto.newPage();
    const peticiones: string[] = [];
    const errores: string[] = [];
    page.on('request', (r) => peticiones.push(r.url()));
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    page.on('pageerror', (e) => errores.push(e.message));
    await page.goto(url, { waitUntil: 'networkidle' });
    await revisar(page, `entrada-${ancho}`);

    // El agente que paga facturas, contestado a mano.
    await pulsar(page, 'Empezar');
    await revisar(page, `zonas-${ancho}`);
    await pulsar(page, 'Ninguno, seguir');
    for (const respuesta of [
      /Cuesta un dinero que no vuelve/,
      /A toda la plantilla o a algunos/,
      /Confidenciales/,
      /Actúa y no lo mira nadie/,
      /Cuando alguien se queja/,
      /De pago, pero nadie/,
      /^No$/,
      /A medias/,
      /^No$/,
    ]) {
      if (String(respuesta).includes('Confidenciales')) await revisar(page, `pregunta-${ancho}`);
      await pulsar(page, respuesta);
    }
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H1');
    assert.equal(await total(page), '52');
    await revisar(page, `resultado-${ancho}`);
    await pulsar(page, /Que una persona lo apruebe/, 'checkbox');
    await pulsar(page, /Nombrar a quien puede pararla/, 'checkbox');
    assert.ok(Number(await total(page)) < 40, 'las medidas no bajan el total');
    await revisar(page, `medidas-${ancho}`);
    await pulsar(page, 'Copiar resumen');
    await page.getByText('Copiado.').waitFor();
    const copia = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(copia, /Montaña, 52 de 100/);
    assert.match(copia, /Con estas medidas: Dunas/);

    // Una línea roja no enseña puntuación.
    await pulsar(page, 'Empezar otro');
    await pulsar(page, /Deduce cómo se siente/, 'checkbox');
    await pulsar(page, 'Seguir');
    await page.getByRole('heading', { name: 'Fuera del mapa' }).waitFor();
    assert.equal(await page.locator('.total').count(), 0);
    await revisar(page, `fuera-${ancho}`);

    // Todo dudas: niebla.
    await pulsar(page, 'Empezar otro');
    await pulsar(page, 'Ninguno, seguir');
    for (let i = 0; i < 9; i++) await pulsar(page, 'No lo sé');
    await page.getByText(/Hay demasiados «no lo sé»/).waitFor();
    await revisar(page, `niebla-${ancho}`);
    // Se corrige una respuesta suelta y se vuelve al resultado.
    await pulsar(page, 'Cambiar: Dónde se mete');
    await pulsar(page, /Habla con clientes/, 'checkbox');
    await pulsar(page, 'Seguir');
    await page.getByText('Puede que tengas que avisar').waitFor();
    await pulsar(page, 'Cambiar: Cuánto hace sola');
    await pulsar(page, /Da ideas/);
    await page.locator('.total').waitFor();
    assert.ok(Number(await total(page)) < 64);

    if (ancho === 1280 && fotos) await page.pdf({ path: `${fotos}/impreso.pdf`, format: 'A4' });
    await page.reload({ waitUntil: 'networkidle' });
    await pulsar(page, /criba de currículos/);
    await revisar(page, `ejemplo-${ancho}`);

    assert.deepEqual(
      peticiones.filter((p) => !p.startsWith(url)),
      [],
      'hay peticiones fuera',
    );
    assert.deepEqual(errores, [], 'hay errores en la consola');
    await contexto.close();
    console.log(`${ancho} px: recorrido completo con el teclado, sin errores.`);
  }
} finally {
  await navegador.close();
  await servidor.close();
}
