#!/usr/bin/env node
// Runs the site checks against a built preview, so the same command works
// locally and in CI:
//
//   npm run build && node scripts/run-checks.mjs
//
// It starts `astro preview` on a free port, waits for it to answer, runs the
// checks, and always shuts the server down. Exits non-zero if any check fails.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.CHECK_PORT || 4331);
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

const preview = spawn(bin('astro'), ['preview', '--port', String(port), '--host', '127.0.0.1'], {
  cwd: projectRoot,
  stdio: ['ignore', 'ignore', 'pipe'],
});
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
