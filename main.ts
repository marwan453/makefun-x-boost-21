// Entry for make.fun X-boost daily 2026-12-24.
// Validates POSTS.json and copies it byte-for-byte to the output directory.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
let outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(botDir, 'POSTS.json'));
const data = JSON.parse(raw.toString('utf8'));
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  console.error('POSTS.json must list 1 to 4 posts');
  process.exit(1);
}
for (const post of data.posts) {
  if (!/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)) {
    console.error(`not an X post address: ${post}`);
    process.exit(1);
  }
}
try {
  mkdirSync(outputDir, { recursive: true });
} catch {
  outputDir = join(here, 'out');
  mkdirSync(outputDir, { recursive: true });
}
const target = join(outputDir, 'POSTS.json');
writeFileSync(target, raw);
if (!readFileSync(target).equals(raw)) {
  console.error('copy verification failed');
  process.exit(1);
}
console.log(`copied ${data.posts.length} posts to ${outputDir}`);
