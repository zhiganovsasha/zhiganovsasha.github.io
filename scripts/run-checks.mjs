#!/usr/bin/env node
// Runs the site checks against a built preview, so the same command works
// locally and in CI:
//
//   npm run build && node scripts/run-checks.mjs
//
// It starts `astro preview` on a free port, waits for it to answer, runs the
// checks, and always shuts the server down. Exits non-zero if any check fails.
//
// Astro 7 changed how `astro preview` runs: it now hands the server to a
// background process and guards it with a lock file, so "already running"
// short-circuits to a message instead of serving a second build, and killing
// the spawned process no longer stops the server. `--ignore-lock` keeps the
// server in the foreground, tied to the process this script owns, which is why
// it is passed below. Without it a leftover server from an earlier run made
// every following run fail with "Preview server did not start".
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Pick a port that is actually free. This is not cosmetic: astro preview
// silently falls back to the next port when the requested one is taken, so a
// fixed port let the checks wait on 4331 while the server answered on 4332 —
// or, worse, test whatever else was already listening there.
const findFreePort = (start) =>
  new Promise((resolve) => {
    const tryPort = (candidate) => {
      const server = net.createServer();
      server.once('error', () => tryPort(candidate + 1));
      server.once('listening', () => server.close(() => resolve(candidate)));
      server.listen(candidate, '127.0.0.1');
    };
    tryPort(start);
  });

const port = Number(process.env.CHECK_PORT) || (await findFreePort(4331));
const base = `http://localhost:${port}`;

if (!existsSync(path.join(projectRoot, 'dist', 'index.html'))) {
  console.error('dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

const bin = (name) =>
  path.join(projectRoot, 'node_modules', '.bin', process.platform === 'win32' ? name + '.cmd' : name);

function run(label, command, args) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: projectRoot, stdio: 'inherit' });
    child.on('exit', (code) => resolve({ label, code: code ?? 1 }));
    child.on('error', () => resolve({ label, code: 1 }));
  });
}

async function waitForServer(timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(base + '/', { signal: AbortSignal.timeout(3000) });
      if (response.ok) return true;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return false;
}

const preview = spawn(
  bin('astro'),
  ['preview', '--port', String(port), '--host', '127.0.0.1', '--ignore-lock'],
  {
    cwd: projectRoot,
    stdio: ['ignore', 'ignore', 'pipe'],
  },
);
let previewErrors = '';
preview.stderr.on('data', (chunk) => {
  previewErrors += chunk.toString();
});

const stopPreview = () => {
  if (!preview.killed) preview.kill('SIGTERM');
};
process.on('exit', stopPreview);
process.on('SIGINT', () => {
  stopPreview();
  process.exit(130);
});

const up = await waitForServer();
if (!up) {
  stopPreview();
  console.error('Preview server did not start on ' + base);
  if (previewErrors) console.error(previewErrors.slice(-2000));
  process.exit(1);
}

// Confirm the answer came from this build. A stale preview of the same project
// would otherwise be tested instead, and the results would look fine.
const builtHome = readFileSync(path.join(projectRoot, 'dist', 'index.html'), 'utf8');
const servedHome = await fetch(base + '/', { signal: AbortSignal.timeout(5000) })
  .then((response) => response.text())
  .catch(() => '');
if (servedHome.trim() !== builtHome.trim()) {
  stopPreview();
  console.error('The server on ' + base + ' is not serving dist/. Aborting so the checks');
  console.error('cannot pass against a stale or unrelated site.');
  process.exit(1);
}

const steps = [];
// Duplicate ids come straight from the build output, no server needed.
steps.push(await run('duplicate ids', process.execPath, ['scripts/check-duplicate-ids.mjs']));
steps.push(await run('regressions', process.execPath, ['scripts/check-regressions.mjs', base]));
steps.push(await run('site behaviour', process.execPath, ['check-site.mjs', base]));

stopPreview();

const failed = steps.filter((step) => step.code !== 0);
console.log('');
for (const step of steps) {
  console.log(`${step.code === 0 ? 'PASS' : 'FAIL'} ${step.label}`);
}
process.exit(failed.length ? 1 : 0);
