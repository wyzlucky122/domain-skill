#!/usr/bin/env node
/**
 * 用 Playwright 启动 Chromium，打开 GitCode PR「门禁检查」页，渲染完成后保存整页 HTML。
 *
 * 依赖：npm install && npx playwright install chromium
 *
 * 用法（在业务仓库根，-o 指向项目内文件）：
 *   node save_gitcode_check_html.js --url https://gitcode.com/o/r/pull/1/check -o gitcode-pr-check.html
 *   node save_gitcode_check_html.js -u …/check -o ./gitcode-pr-check.html --headed
 */

import fs from 'fs';
import { parseArgs } from 'util';

async function main() {
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    console.error(
      '无法导入 playwright：请在本目录执行 npm install，并执行 npx playwright install chromium',
    );
    process.exit(1);
  }

  const { values } = parseArgs({
    options: {
      url: { type: 'string', short: 'u' },
      out: { type: 'string', short: 'o', default: 'gitcode-pr-check.html' },
      timeout: { type: 'string', default: '120000' },
      'wait-after': { type: 'string', default: '8000' },
      headed: { type: 'boolean', default: false },
    },
    allowPositionals: false,
  });

  if (!values.url) {
    console.error('缺少参数 --url / -u');
    process.exit(1);
  }

  const timeout = Number(values.timeout);
  const waitAfterMs = Number(values['wait-after']);
  const ua =
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

  const browser = await chromium.launch({ headless: !values.headed });
  try {
    const context = await browser.newContext({ locale: 'zh-CN', userAgent: ua });
    const page = await context.newPage();
    await page.goto(values.url, { waitUntil: 'networkidle', timeout });
    await page.waitForTimeout(waitAfterMs);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1500);
    const html = await page.content();
    fs.writeFileSync(values.out, html, 'utf8');
    console.error(`wrote ${values.out} (${html.length} bytes)`);
    await context.close();
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
