// Busca lo que no debe publicarse: claves, correos y rutas de un equipo.
//
//   node herramientas/buscar-secretos.mjs              archivos que git conoce o conocería
//   node herramientas/buscar-secretos.mjs --historial  además, todos los commits y sus autores
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });

export const PATRONES = [
  ['clave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['clave de GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ['clave de un servicio de IA', /\bsk-[A-Za-z0-9_-]{20,}/],
  ['clave de AWS', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['clave de Google', /\bAIza[A-Za-z0-9_-]{30,}/],
  ['clave de Slack', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['token JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
  [
    'contraseña o token asignado',
    /\b(?:password|passwd|contrase(?:ñ|n)a|secret|token|api[_-]?key)\b["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i,
  ],
  ['ruta de un equipo', /\b[A-Z]:\\{1,2}[\w.-]+\\|\/(?:home|Users)\/[a-z][\w.-]+\//],
  ['dirección IP privada', /\b(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+\b/],
];
const CORREO = /[\w.+-]+@[\w-]+\.[\w.-]*[a-z]/gi;
export const correoPublico = (c) =>
  /(?:^|[.@])(?:noreply\.github\.com|example\.(?:com|org)|noreply@anthropic\.com)$/i.test(c);

/** Motivos por los que una línea no puede publicarse. */
export function revisarLinea(linea) {
  const motivos = PATRONES.filter(([, patron]) => patron.test(linea)).map(([nombre]) => nombre);
  if ((linea.match(CORREO) ?? []).some((c) => !correoPublico(c))) motivos.push('correo');
  return motivos;
}

function principal() {
  const hallazgos = [];
  const revisar = (texto, donde) =>
    texto.split('\n').forEach((linea, i) => {
      for (const motivo of revisarLinea(linea)) hallazgos.push(`${donde(i)}: ${motivo}`);
    });

  const archivos = git('ls-files', '--cached', '--others', '--exclude-standard')
    .split('\n')
    .filter((a) => a && existsSync(a));
  for (const archivo of archivos) {
    if (archivo === 'pnpm-lock.yaml') continue;
    revisar(archivo, () => `${archivo} (nombre)`);
    revisar(readFileSync(archivo, 'utf8'), (i) => `${archivo}:${i + 1}`);
  }

  if (process.argv.includes('--historial')) {
    const commits = git('rev-list', '--all').split('\n').filter(Boolean);
    for (const c of commits) {
      const corto = c.slice(0, 7);
      revisar(
        git('show', '-s', '--format=%an <%ae>%n%cn <%ce>%n%B', c),
        () => `${corto} (autor o mensaje)`,
      );
      revisar(
        git('show', '--format=', c, '--', '.', ':!pnpm-lock.yaml'),
        () => `${corto} (contenido)`,
      );
    }
    console.log(`Historial revisado: ${commits.length} commits.`);
  }

  if (hallazgos.length) {
    console.error(`No se puede publicar:\n  ${[...new Set(hallazgos)].join('\n  ')}`);
    process.exit(1);
  }
  console.log(`Sin secretos en ${archivos.length} archivos.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) principal();
