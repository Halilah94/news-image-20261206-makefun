// Entry for the make.fun bounty "Sum up 6 December's world news in one image"
// (news-image-20261206). The summary image is rendered in advance and shipped
// beside this file as a single line of base64 in entry.b64 (the binary PNG
// cannot be pushed through the GitHub MCP tools, which reject non-UTF-8
// content); this program decodes it and copies it to the grader's output
// directory. Node 22, standard library only, no network.
//
// Run it locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   # then open out/entry.png — a 1024x1024 PNG, under 1 MiB.

import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
const png = Buffer.from(readFileSync(join(here, 'entry.b64'), 'utf8').trim(), 'base64');
const target = join(outDir, 'entry.png');
writeFileSync(target, png);
// The decode is byte for byte the shipped picture, so two runs always agree.
console.log(`wrote ${target} (${png.length} bytes)`);

checkPicture(target);

// The competition gate refuses a picture over 1 MiB or over 1024x1024 px, or
// one that is not a whole PNG/JPEG. This prints a warning for each limit the
// shipped picture breaks, so a local run surfaces it before submission.
function checkPicture(file: string): void {
  const bytes = statSync(file).size;
  const head = readFileSync(file).subarray(0, 64);
  const problems: string[] = [];
  if (bytes > 1048576) problems.push(`entry.png is ${bytes} bytes (max 1048576)`);
  const size = pngSize(head);
  if (size === null) problems.push('entry.png is not a PNG (checked by its first bytes)');
  else if (size.width > 1024 || size.height > 1024) {
    problems.push(`entry.png is ${size.width}x${size.height} px (max 1024x1024)`);
  }
  for (const p of problems) console.error(`picture check: ${p}`);
}

// Width and height from a PNG's IHDR chunk, or null when the bytes are not a PNG.
function pngSize(b: Uint8Array): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !magic.every((v, i) => b[i] === v)) return null;
  if (String.fromCharCode(...b.subarray(12, 16)) !== 'IHDR') return null;
  const u32 = (at: number): number =>
    ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  return { width: u32(16), height: u32(20) };
}
