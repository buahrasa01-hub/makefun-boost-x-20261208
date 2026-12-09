// Boost X entry runner written for this submission.
// It reads the four quote-post addresses, sanity-checks them,
// and publishes a clean copy for the grader to pick up.
import fs from 'node:fs';
import path from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR || '/bot';
const targetDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const sourceFile = path.join(sourceDir, 'POSTS.json');
const targetFile = path.join(targetDir, 'POSTS.json');

function fail(message: string): never {
  console.error('boost-x: ' + message);
  process.exit(1);
}

let raw = '';
try {
  raw = fs.readFileSync(sourceFile, 'utf8');
} catch {
  fail('POSTS.json is missing next to main.ts');
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail('POSTS.json is not valid JSON');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail('POSTS.json must list at least one post address');
}
if (posts.length > 4) {
  fail('POSTS.json may list at most four post addresses');
}

const statusPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const cleaned: string[] = [];
for (const entry of posts) {
  if (typeof entry !== 'string' || !statusPattern.test(entry.trim())) {
    fail('every entry must be an x.com status address');
  }
  const address = entry.trim();
  if (!cleaned.includes(address)) cleaned.push(address);
}

if (cleaned.length !== posts.length) {
  fail('POSTS.json contains duplicate post addresses');
}

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(targetFile, JSON.stringify({ posts: cleaned }, null, 2) + '\n');
console.log('boost-x: wrote ' + cleaned.length + ' unique post addresses');
