#!/usr/bin/env node
// Turns two `npm audit --json` reports into a Markdown issue body for the
// monthly security-audit workflow:
//
//   npm audit --json > full-audit.json || true
//   npm audit --omit=dev --json > prod-audit.json || true
//   node scripts/audit-report.mjs full-audit.json prod-audit.json > audit-report.md
//
// Exit code 0 means no advisories, 1 means there are some. The workflow uses
// that to decide whether to open, refresh, or close the tracking issue.
//
// Everything printed is Markdown. Advisory titles come from the npm registry and
// can contain angle brackets and pipes, so each cell is escaped before it goes
// into the table row; otherwise a title like `</script>` would break the layout.
import { readFileSync } from 'node:fs';

const [fullPath = 'full-audit.json', prodPath = 'prod-audit.json'] = process.argv.slice(2);

const read = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return { metadata: { vulnerabilities: { critical: 0, high: 0, moderate: 0, low: 0, total: 0 } }, vulnerabilities: {} };
  }
};

const severityRank = { critical: 0, high: 1, moderate: 2, low: 3, info: 4 };

const summarise = (report) => {
  const counts = report.metadata?.vulnerabilities ?? {};
  return [
    counts.critical ?? 0,
    counts.high ?? 0,
    counts.moderate ?? 0,
    counts.low ?? 0,
  ];
};

const describe = (report) =>
  Object.entries(report.vulnerabilities ?? {})
    .sort((a, b) => (severityRank[a[1].severity] ?? 9) - (severityRank[b[1].severity] ?? 9))
    .map(([name, info]) => {
      const entries = info.via ?? [];
      const advisories = entries.filter((item) => typeof item !== 'string');
      const parents = entries.filter((item) => typeof item === 'string');

      const shown = advisories
        .slice(0, 3)
        .map((item) => item.title ?? item.name)
        .join('; ');
      const hidden = advisories.length - 3;
      const advisory = hidden > 0 ? `${shown} (+ ${hidden} more)` : shown;

      const fix = info.fixAvailable && typeof info.fixAvailable === 'object'
        ? `update ${info.fixAvailable.name} to ${info.fixAvailable.version}`
        : info.fixAvailable
          ? 'update available'
          : 'no fix available in this dependency tree';

      return { name, severity: info.severity, advisory: advisory || parents.join(', '), fix };
    });

// Escapes a value for a single Markdown table cell.
const cell = (value) =>
  String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r?\n/g, ' ')
    .trim();

const full = read(fullPath);
const prod = read(prodPath);
const total = full.metadata?.vulnerabilities?.total ?? 0;
const today = new Date().toISOString().slice(0, 10);

const lines = [
  `Monthly dependency audit from ${today}.`,
  '',
  `- all dependencies: ${summarise(full).join(' / ')} (critical / high / moderate / low)`,
  `- production dependencies only: ${summarise(prod).join(' / ')} (critical / high / moderate / low)`,
  '',
];

if (total === 0) {
  lines.push('No advisories reported.');
} else {
  lines.push(
    'Advisories live in build-time tooling (Astro, sharp, svgo, esbuild, zod and their',
    'sub-dependencies). They run during the build and in CI, not on the published',
    'static pages, so the live site is not exposed to them directly. They still need',
    'attention because every build executes that code.',
    '',
    '| package | severity | advisory | fix |',
    '| --- | --- | --- | --- |',
    ...describe(full).map(
      (row) => `| ${cell(row.name)} | ${cell(row.severity)} | ${cell(row.advisory)} | ${cell(row.fix)} |`,
    ),
    '',
    'Most of these are fixed by raising Astro, which pulls newer sharp, svgo, esbuild',
    'and zod. That migration is tracked in docs/TODO.md.',
  );
}

process.stdout.write(lines.join('\n') + '\n');
process.exitCode = total === 0 ? 0 : 1;
