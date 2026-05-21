// Playwright-driven media capture for README assets.
// Usage:  node scripts/media-capture/capture.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.APP_URL ?? 'http://localhost:5174';
const OUT = path.resolve('docs/media');
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORT = { width: 1280, height: 800 };
const HASPREFIX = `func HasPrefix(s, prefix string) bool {\n\treturn len(s) >= len(prefix) && s[0:len(prefix)] == prefix\n}\n`;

async function selectSnippetByTitle(page, title) {
  await page.locator(`button:has-text("${title}")`).first().click();
  await page.waitForTimeout(400);
}

async function ensureMode(page, want) {
  const btn = page.locator('button', { hasText: /^Mode:/ }).first();
  const txt = (await btn.textContent()) ?? '';
  if (!txt.includes(want)) {
    await btn.click();
    await page.waitForTimeout(150);
  }
}

async function shoot(page, name) {
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log('wrote', file);
}

async function typeKeys(page, text, { perCharMs = 0 } = {}) {
  await page.locator('.typing-snippet').click();
  for (const ch of text) {
    if (ch === '\n') await page.keyboard.press('Enter');
    else if (ch === '\t') await page.keyboard.press('Tab');
    else await page.keyboard.type(ch, { delay: 0 });
    if (perCharMs > 0) await page.waitForTimeout(perCharMs);
  }
}

async function newScene(browser, { record = false } = {}) {
  const ctx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: record ? 1 : 2,
    ...(record ? { recordVideo: { dir: OUT, size: VIEWPORT } } : {}),
  });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('.typing-snippet');
  await page.waitForTimeout(300);
  return { ctx, page };
}

async function main() {
  const browser = await chromium.launch();

  // 1) Hero — default snippet, idle.
  {
    const { ctx, page } = await newScene(browser);
    await shoot(page, '01-hero');
    await ctx.close();
  }

  // 2) Snippet loaded — short stdlib snippet.
  {
    const { ctx, page } = await newScene(browser);
    await selectSnippetByTitle(page, 'strings.HasPrefix');
    await shoot(page, '02-snippet-loaded');
    await ctx.close();
  }

  // 3) Mid-typing — partial correct.
  {
    const { ctx, page } = await newScene(browser);
    await selectSnippetByTitle(page, 'strings.HasPrefix');
    await ensureMode(page, 'Literal');
    await typeKeys(page, 'func HasPrefix(s, prefix ');
    await page.waitForTimeout(150);
    await shoot(page, '03-mid-typing');
    await ctx.close();
  }

  // 4) Wrong key — error styling.
  {
    const { ctx, page } = await newScene(browser);
    await selectSnippetByTitle(page, 'strings.HasPrefix');
    await ensureMode(page, 'Literal');
    await typeKeys(page, 'func HasPrefix(s, prefix ');
    await page.keyboard.type('Z');
    await page.waitForTimeout(150);
    await shoot(page, '04-wrong-key');
    await ctx.close();
  }

  // 5) Results modal — type whole snippet to completion.
  {
    const { ctx, page } = await newScene(browser);
    await selectSnippetByTitle(page, 'strings.HasPrefix');
    await ensureMode(page, 'Literal');
    await typeKeys(page, HASPREFIX, { perCharMs: 15 });
    // Some test environments race the final Enter; give a tiny grace + retry.
    await page.waitForTimeout(200);
    if (!(await page.locator('text=Snippet complete').count())) {
      await page.locator('.typing-snippet').click();
      await page.waitForTimeout(50);
      await page.keyboard.press('Enter');
    }
    await page.waitForSelector('text=Snippet complete', { timeout: 5000 });
    await page.waitForTimeout(300);
    await shoot(page, '05-results');
    await ctx.close();
  }

  // 6) Help modal.
  {
    const { ctx, page } = await newScene(browser);
    await page.locator('button[aria-label="Open touch-typing help"]').click();
    await page.waitForSelector('text=How to touch-type');
    await page.waitForTimeout(200);
    await shoot(page, '06-help');
    await ctx.close();
  }

  // 7) Recorded typing video.
  {
    const { ctx, page } = await newScene(browser, { record: true });
    await selectSnippetByTitle(page, 'strings.HasPrefix');
    await ensureMode(page, 'Literal');
    await page.waitForTimeout(500);
    await page.locator('.typing-snippet').click();
    for (const ch of HASPREFIX) {
      const delay = 55 + Math.floor(Math.random() * 70);
      if (ch === '\n') await page.keyboard.press('Enter');
      else if (ch === '\t') await page.keyboard.press('Tab');
      else await page.keyboard.type(ch, { delay: 0 });
      await page.waitForTimeout(delay);
    }
    await page.waitForTimeout(2200);
    const video = page.video();
    await page.close();
    if (video) {
      const tmp = await video.path();
      await ctx.close();
      const target = path.join(OUT, 'demo.webm');
      fs.copyFileSync(tmp, target);
      console.log('wrote', target);
    } else {
      await ctx.close();
    }
  }

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
