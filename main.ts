// Sunset Shores — Beach Football (Node 22, standard library only).
//
// The entry that won this account's duel: a five-a-side beach soccer game at
// golden hour — raked-sand pitch in gentle perspective between the sea and
// the towel crowd, bamboo goals, short passing triangles that beat heavy
// sand, a sea breeze that bends a rising shot, stamina-limited sprinting,
// pressing with a lane-cutter, kick-ins, corners, and a two-minute match
// that ends on a full-time screen with a rematch.
//
// The playable game is the static site under game/ beside this file (no
// network, keyboard and mouse, procedural WebAudio). This program hands it
// in: it copies game/ and screenshots/ to the output directory and writes
// dossier.json with the vendored make.fun library in vendor/.
//
// Safety rules learned the hard way: paths resolve from this file's own
// location or MAKEFUN_BOT_DIR, never from the working directory (the grader
// runs from / with the repo read-only), and the output directory itself is
// never deleted — it can be a mount point owned by another user, so files
// are simply written over whatever is there. Two runs are byte-identical.
//
// Serve locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const botDir = process.env.MAKEFUN_BOT_DIR ?? fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(botDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(botDir, 'screenshots'))) {
  cpSync(join(botDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's caps: at most four screenshots of 256 KiB, a bounded game
// tree, and a dossier text budget the outline fits comfortably inside.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('Sunset Shores: game, screenshots and dossier.json written.');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`Sunset Shores: buildDossier refused this entry: ${err.message}`);
  process.exitCode = 1;
}
