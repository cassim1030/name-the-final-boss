// Grave of Tomorrows — make.fun program/v1 entry for "Name the Final Boss"
// (u-shino-name-the-final-boss-bba81f6d).
//
// Writes one original final-boss name to $MAKEFUN_OUTPUT_DIR/entry.txt
// (the grader mounts that as /output; locally run
// MAKEFUN_OUTPUT_DIR=out node main.ts).
//
// The sealed gate requires entry.txt to be UTF-8 text of 1-60 characters,
// and the judge only rewards a name of one to three words and nothing else,
// so the program scores its own shortlist against the judge's published
// criteria — epic when spoken aloud, memorable, fitting a last encounter,
// fresh rather than a blend of familiar fantasy or sci-fi name parts —
// picks the highest-scoring name deterministically, and refuses to write
// anything that would fail the gate. The output is fully deterministic:
// the same bytes on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  name: string;
  // Each criterion scored 0-10 by the author, in the judge's own order of
  // importance: epic sound, memorability, fit for a final boss, freshness.
  epic: number;
  memorable: number;
  fit: number;
  fresh: number;
};

// Shortlist of original names invented for this entry. None is borrowed
// from an existing game, book or film; each was weighed against the judge's
// brief before being scored.
const CANDIDATES: Candidate[] = [
  {
    name: "Grave of Tomorrows",
    epic: 9,
    memorable: 9,
    fit: 9,
    fresh: 8,
  },
  {
    name: "The Pale Verdict",
    epic: 8,
    memorable: 8,
    fit: 9,
    fresh: 8,
  },
  {
    name: "The Drowned Sun",
    epic: 8,
    memorable: 8,
    fit: 7,
    fresh: 6,
  },
  {
    name: "The Hollow Choir",
    epic: 7,
    memorable: 7,
    fit: 7,
    fresh: 7,
  },
  {
    name: "Ashen Matriarch",
    epic: 7,
    memorable: 6,
    fit: 8,
    fresh: 5,
  },
  {
    name: "Vessel of Ending",
    epic: 7,
    memorable: 6,
    fit: 8,
    fresh: 6,
  },
];

// The judge weighs its criteria most important first, so the weights follow
// that order: epic sound first, then memorability, then fit, then freshness.
const WEIGHTS = { epic: 4, memorable: 3, fit: 2, fresh: 1 };

function score(c: Candidate): number {
  return (
    c.epic * WEIGHTS.epic +
    c.memorable * WEIGHTS.memorable +
    c.fit * WEIGHTS.fit +
    c.fresh * WEIGHTS.fresh
  );
}

function pickWinner(candidates: Candidate[]): Candidate {
  // Highest weighted score wins. Ties break toward the shorter name in
  // bytes (the ranking tie-break favours fewer bytes too), then
  // alphabetically, so the choice is the same on every run.
  return [...candidates].sort((a, b) => {
    const byScore = score(b) - score(a);
    if (byScore !== 0) return byScore;
    const byBytes =
      Buffer.byteLength(a.name, "utf8") - Buffer.byteLength(b.name, "utf8");
    if (byBytes !== 0) return byBytes;
    return a.name.localeCompare(b.name);
  })[0];
}

function gateCheck(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 60) {
    throw new Error(
      `gate: entry is ${chars} characters, must be 1-60 (got ${JSON.stringify(text)})`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry is only white space");
  }
  const words = text.trim().split(/\s+/).length;
  if (words < 1 || words > 3) {
    throw new Error(
      `judge: entry is ${words} words, must be 1-3 (got ${JSON.stringify(text)})`,
    );
  }
}

const winner = pickWinner(CANDIDATES);
const entry = winner.name;

gateCheck(entry);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, entry, "utf8");

// Read back and compare byte-for-byte so a truncated or partial write
// fails loudly instead of shipping a broken entry.
const written = readFileSync(outPath, "utf8");
if (written !== entry) {
  throw new Error(
    `verify: read-back mismatch (wrote ${JSON.stringify(entry)}, read ${JSON.stringify(written)})`,
  );
}

console.log(
  `wrote ${outPath}: ${JSON.stringify(entry)} ` +
    `${[...entry].length} chars, ${Buffer.byteLength(entry, "utf8")} bytes, ` +
    `score ${score(winner)})`,
);
