// Deterministic entrypoint for the GoBull.ai waitlist X-quote engagement bounty.
// Validates POST.json locally (no network, no wall clock) and copies its exact bytes
// from MAKEFUN_BOT_DIR (/bot) to MAKEFUN_OUTPUT_DIR (/output).

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_PATH = join(BOT_DIR, 'POST.json');
const X_STATUS_PATTERN = /^https:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\/(?:i\/web|[A-Za-z0-9_]+)\/status\/\d+(?:[?#].*)?$/;

function verifyPostPointer(path: string): void {
  const parsed = JSON.parse(readFileSync(path, 'utf8')) as unknown;
  if (typeof parsed !== 'object' || parsed === null || typeof (parsed as { url?: unknown }).url !== 'string') {
    throw new Error('POST.json must be a JSON object with a string "url" field.');
  }
  const url = (parsed as { url: string }).url;
  if (!X_STATUS_PATTERN.test(url)) {
    throw new Error(`POST.json url does not match an X status URL: ${url}`);
  }
}

try {
  verifyPostPointer(POST_PATH);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(POST_PATH, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`Failed to emit POST.json from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
