// main.ts — hand-in program for the BLEND LAB word game.
//
// Job: assemble the submission bundle inside the output directory.
//   1. Mirror game/ and (when present) screenshots/ from beside this file
//      into the output directory.
//   2. Ask the kit library to write the dossier for that output tree.
//   3. If the library refuses, explain why on stderr and fail loudly.
//
// Everything here is anchored to this file's own location, never to the
// process working directory, and nothing is ever written outside the
// output directory. Node 22 standard library only.

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { buildDossier } from "./vendor/makefun-game.ts";

// ---------------------------------------------------------------------------
// Caps handed to the dossier builder (and mirrored in our own audit below).
// ---------------------------------------------------------------------------

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

const DOSSIER_NAME = "dossier.json";
const GAME_DIR_NAME = "game";
const SHOTS_DIR_NAME = "screenshots";
const INDEX_NAME = "index.html";

// ---------------------------------------------------------------------------
// Locations, resolved from this file rather than from process.cwd().
// ---------------------------------------------------------------------------

function repoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

// ---------------------------------------------------------------------------
// Tree walking: used only to explain a refusal in plain numbers.
// ---------------------------------------------------------------------------

type TreeTally = {
  files: number;
  bytes: number;
  longPaths: string[];
};

function tallyTree(root: string, base: string): TreeTally {
  const tally: TreeTally = { files: 0, bytes: 0, longPaths: [] };
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        tally.files += 1;
        tally.bytes += statSync(full).size;
        const shown = relative(base, full);
        if (Buffer.byteLength(shown, "utf8") > CAPS.game_path_max_bytes) {
          tally.longPaths.push(shown);
        }
      }
    }
  };
  walk(root);
  return tally;
}

// ---------------------------------------------------------------------------
// Screenshot audit: count, size, name and format, checked independently
// of whatever the dossier builder reports, so the report stays useful
// even if the builder's error carries no detail of its own.
// ---------------------------------------------------------------------------

type ShotProblem = string;

function sniffFormat(header: Buffer): string {
  if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return "jpeg";
  }
  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47
  ) {
    return "png";
  }
  return "unknown";
}

function auditShots(shotsDir: string): ShotProblem[] {
  const problems: ShotProblem[] = [];
  if (!existsSync(shotsDir)) {
    return problems; // Screenshots are optional at this stage; absence is not a refusal.
  }
  const names = readdirSync(shotsDir).filter((name) => {
    try {
      return statSync(join(shotsDir, name)).isFile();
    } catch {
      return false;
    }
  });
  if (names.length > CAPS.screenshots.max) {
    problems.push(
      `screenshots: ${names.length} files, over the cap of ${CAPS.screenshots.max}`,
    );
  }
  for (const name of names) {
    const full = join(shotsDir, name);
    const bytes = statSync(full).size;
    if (bytes > CAPS.screenshots.max_bytes) {
      problems.push(
        `screenshots/${name}: ${bytes} bytes, over the ${CAPS.screenshots.max_bytes} byte cap`,
      );
    }
    if (!/\.(png|jpe?g)$/i.test(name)) {
      problems.push(`screenshots/${name}: unexpected name/extension (want .png or .jpg)`);
    }
    // Only the first bytes are needed for the magic-number check.
    const format = sniffFormat(readFileSync(full).subarray(0, 8));
    if (format === "unknown") {
      problems.push(`screenshots/${name}: not a PNG or JPEG file`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Refusal reporting: combine what the builder says with our own audit,
// so every problem we can find is listed instead of just the first one.
// ---------------------------------------------------------------------------

function builderComplaints(error: unknown): string[] {
  const found: string[] = [];
  const pushText = (value: unknown): void => {
    if (typeof value === "string" && value.length > 0) {
      found.push(value);
    }
  };
  if (error !== null && typeof error === "object") {
    const record = error as Record<string, unknown>;
    pushText(record.message);
    const refusals = record.refusals;
    if (Array.isArray(refusals)) {
      for (const refusal of refusals) {
        if (typeof refusal === "string") {
          pushText(refusal);
        } else if (refusal !== null && typeof refusal === "object") {
          const item = refusal as Record<string, unknown>;
          pushText(item.message);
          pushText(item.reason);
          pushText(item.detail);
          if (typeof item.path === "string") {
            pushText(`path: ${item.path}`);
          }
        }
      }
    }
    const causes = record.causes;
    if (Array.isArray(causes)) {
      for (const cause of causes) {
        pushText(cause);
      }
    }
  } else {
    pushText(error);
  }
  return found;
}

function reportRefusal(error: unknown, root: string, outDir: string): void {
  const lines: string[] = [];
  lines.push("dossier refused — submission not written:");
  lines.push("");

  for (const complaint of builderComplaints(error)) {
    lines.push(`  - ${complaint}`);
  }

  // Independent audit of the staged tree, so the report names the concrete
  // numbers even when the builder's error is terse.
  const stagedGame = join(outDir, GAME_DIR_NAME);
  if (existsSync(stagedGame)) {
    const tally = tallyTree(stagedGame, outDir);
    lines.push(
      `  - game tree: ${tally.files} files / ${tally.bytes} bytes ` +
        `(caps: ${CAPS.game_max_files} files, ${CAPS.game_max_bytes} bytes)`,
    );
    if (tally.files > CAPS.game_max_files) {
      lines.push(`  - game tree has too many files (${tally.files} > ${CAPS.game_max_files})`);
    }
    if (tally.bytes > CAPS.game_max_bytes) {
      lines.push(`  - game tree is too large (${tally.bytes} > ${CAPS.game_max_bytes} bytes)`);
    }
    for (const longPath of tally.longPaths) {
      lines.push(`  - path over the ${CAPS.game_path_max_bytes} byte cap: ${longPath}`);
    }
    if (!existsSync(join(stagedGame, INDEX_NAME))) {
      lines.push(`  - missing game/${INDEX_NAME}`);
    }
  } else {
    lines.push(`  - missing game directory (expected ${GAME_DIR_NAME}/ beside main.ts)`);
  }

  for (const problem of auditShots(join(root, SHOTS_DIR_NAME))) {
    lines.push(`  - ${problem}`);
  }
  // Also audit the staged copy, in case staging itself changed anything.
  for (const problem of auditShots(join(outDir, SHOTS_DIR_NAME))) {
    if (!problem.startsWith("screenshots: ")) {
      lines.push(`  - staged ${problem}`);
    }
  }

  console.error(lines.join("\n"));
}

// ---------------------------------------------------------------------------
// Assembly.
// ---------------------------------------------------------------------------

function mirrorTree(source: string, destination: string): void {
  mkdirSync(destination, { recursive: true });
  cpSync(source, destination, { recursive: true });
}

function assemble(root: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });

  const gameSource = join(root, GAME_DIR_NAME);
  if (!existsSync(gameSource)) {
    throw new Error(`game directory not found beside main.ts: ${gameSource}`);
  }
  mirrorTree(gameSource, join(outDir, GAME_DIR_NAME));

  const shotsSource = join(root, SHOTS_DIR_NAME);
  if (existsSync(shotsSource)) {
    mirrorTree(shotsSource, join(outDir, SHOTS_DIR_NAME));
  }
}

function main(): void {
  const root = repoRoot();
  const outDir = outputDir();

  assemble(root, outDir);

  try {
    // buildDossier returns the dossier as raw bytes; write them verbatim.
    const dossierBytes: Uint8Array = buildDossier(outDir, CAPS);
    writeFileSync(join(outDir, DOSSIER_NAME), dossierBytes);
  } catch (error) {
    reportRefusal(error, root, outDir);
    process.exit(1);
  }
}

main();
