// Entry point for the make.fun bounty build.
//
// Copies game/ and screenshots/ into the output directory
// (MAKEFUN_OUTPUT_DIR, default /output), builds the submission dossier
// with the vendored makefun-game library, and writes dossier.json
// alongside them. Any failure prints the reason and exits non-zero.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  mkdirSync(outputDir, { recursive: true });

  for (const dir of ["game", "screenshots"]) {
    cpSync(join(rootDir, dir), join(outputDir, dir), { recursive: true });
    console.log(`copied ${dir}/ -> ${join(outputDir, dir)}`);
  }

  const dossier = buildDossier(rootDir, caps);
  const dossierPath = join(outputDir, "dossier.json");
  writeFileSync(dossierPath, dossier);
  console.log(`wrote ${dossierPath} (${dossier.byteLength} bytes)`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier error: ${err.message}`);
  } else if (err instanceof Error) {
    console.error(`build failed: ${err.message}`);
  } else {
    console.error(`build failed: ${String(err)}`);
  }
  process.exit(1);
}
