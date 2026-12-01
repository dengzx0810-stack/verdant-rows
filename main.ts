// Verdant Rows competition packager (Node 22, standard library only).
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (default /output)
// and writes a deterministic dossier.json via the vendored makefun-game.ts library.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyClean(src: string, dest: string): void {
  if (existsSync(dest)) {
    rmSync(dest, { recursive: true, force: true });
  }
  cpSync(src, dest, { recursive: true });
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });

  const gameSrc = join(ROOT, 'game');
  if (!existsSync(gameSrc)) {
    console.error(`main.ts: missing game directory at ${gameSrc}`);
    process.exitCode = 1;
    return;
  }
  copyClean(gameSrc, join(OUTPUT_DIR, 'game'));

  const shotsSrc = join(ROOT, 'screenshots');
  const shotsDest = join(OUTPUT_DIR, 'screenshots');
  if (existsSync(shotsSrc)) {
    copyClean(shotsSrc, shotsDest);
  } else {
    mkdirSync(shotsDest, { recursive: true });
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier validation failed (${err.limit ?? 'rule'}): ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();
