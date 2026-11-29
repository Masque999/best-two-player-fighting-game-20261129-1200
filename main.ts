// Ember Clash — hand-in program.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with the kit's buildDossier.
// It writes only the output directory (MAKEFUN_OUTPUT_DIR, or /output),
// reads only this repository, and runs the same way every time.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTree(name) {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) throw new Error("missing in repository: " + name);
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(dst, { recursive: true });
      for (const inner of readdirSync(src, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        if (!inner.isDirectory() && !inner.isSymbolicLink()) {
          cpSync(join(src, inner.name), join(dst, inner.name));
        }
      }
    } else if (!entry.isSymbolicLink()) {
      cpSync(src, dst);
    }
  }
}

mkdirSync(outDir, { recursive: true });
copyTree("game");
copyTree("screenshots");

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

// Read back what was written and confirm the dossier matches the tree.
const written = readFileSync(join(outDir, "dossier.json"));
const rebuilt = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
if (!written.equals(rebuilt)) throw new Error("dossier.json does not match the game tree");
console.log("wrote " + outDir + " (dossier " + written.length + " bytes)");
