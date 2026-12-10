// Scripted screenshot: boot the dev server, load the game headless, wait N rendered
// frames, write tmp/shots/<name>.png. For CI and regression shots (PLAN.md §12).
//
//   npx tsx scripts/shot.ts [--frames 120] [--name m0]
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { createServer, type ViteDevServer } from 'vite';
import { HEADLESS_WEBGL_ARGS, SHOT_VIEWPORT } from './browserArgs';

const DEFAULT_FRAMES = 120;
const SHOT_PORT = 5199;
const FRAME_TIMEOUT_MS = 60_000;
const OUT_DIR = path.posix.join('tmp', 'shots');

function readOptions(): { frames: number; name: string } {
  const { values } = parseArgs({
    options: {
      frames: { type: 'string', default: String(DEFAULT_FRAMES) },
      name: { type: 'string', default: 'shot' },
    },
  });
  const frames = Number(values.frames);
  if (!Number.isInteger(frames) || frames < 1) throw new Error(`--frames must be a positive integer, got ${values.frames}`);
  if (!/^[\w-]+$/.test(values.name)) throw new Error(`--name may contain only letters, digits, _ and -`);
  return { frames, name: values.name };
}

async function startServer(): Promise<{ server: ViteDevServer; url: string }> {
  const server = await createServer({ server: { port: SHOT_PORT }, logLevel: 'warn' });
  await server.listen();
  const url = server.resolvedUrls?.local[0];
  if (!url) throw new Error('Vite did not report a local URL');
  return { server, url };
}

async function capture(url: string, frames: number, outFile: string): Promise<void> {
  const browser = await chromium.launch({ args: HEADLESS_WEBGL_ARGS });
  try {
    const page = await browser.newPage({ viewport: SHOT_VIEWPORT });
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto(url);
    await page.waitForFunction((n) => (window.__BUZHOU__?.frame ?? 0) >= n, frames, { timeout: FRAME_TIMEOUT_MS });
    await page.screenshot({ path: outFile });
    if (errors.length > 0) throw new Error(`Page reported errors:\n${errors.join('\n')}`);
  } finally {
    await browser.close();
  }
}

async function main(): Promise<void> {
  const { frames, name } = readOptions();
  const outFile = path.posix.join(OUT_DIR, `${name}.png`);
  await mkdir(OUT_DIR, { recursive: true });
  const { server, url } = await startServer();
  try {
    await capture(url, frames, outFile);
  } finally {
    await server.close();
  }
  console.log(`Wrote ${outFile} after ${frames} frames`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
