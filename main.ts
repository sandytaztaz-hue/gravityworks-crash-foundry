// GRAVITYWORKS: Crash-Test Foundry — main.ts (make.fun entrypoint)
// Copies game/ and screenshots/ from the repo root into the output dir and
// writes dossier.json via the kit's buildDossier. Deterministic: no
// timestamps, no randomness, no network — two runs write identical bytes.
// Run with: node --experimental-strip-types main.ts (Node 22), or via the kit.
import { buildDossier } from './vendor/makefun-game.ts';
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const rootDir = new URL('.', import.meta.url).pathname;

function copyTree(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir).sort();
  for (const entry of entries) {
    if (entry.startsWith('.')) continue;
    const src = join(srcDir, entry);
    const dest = join(destDir, entry);
    const st = statSync(src);
    if (st.isDirectory()) copyTree(src, dest);
    else if (st.isFile()) copyFileSync(src, dest);
  }
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  copyTree(join(rootDir, 'game'), join(outDir, 'game'));
  copyTree(join(rootDir, 'screenshots'), join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

main();
