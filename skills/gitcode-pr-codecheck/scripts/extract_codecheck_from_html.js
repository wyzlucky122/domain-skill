#!/usr/bin/env node
/**
 * 从 GitCode PR「门禁检查」页保存的 HTML 中抽取 CodeCheck 失败条目（仅 Node 内置模块）。
 *
 * 用法:
 *   node extract_codecheck_from_html.js -i gitcode-pr-check.html -o codecheck-report.json
 *   type gitcode-pr-check.html | node extract_codecheck_from_html.js -i - -o -
 */

import fs from 'fs';
import { parseArgs } from 'util';

const SUMMARY_RE = /build\s+job\s+failed\s*[\(（]\s*\d+\s*error[^\)）]*[\)）]/i;
const TITLE_RE = /^codecheck\s*-\s*(\[[^\]]+\])\s*(.+?)\s*:\s*$/is;
const ITEM_SEGMENT_RE =
  /<div[^>]+class="[^"]*failed-job-list__item__title[^"]*"[^>]*>(.*?)<\/div>\s*<div[^>]+class="[^"]*failed-job-list__item__path[^"]*"[^>]*>(.*?)<\/div>\s*<div[^>]+class="[^"]*failed-job-list__item__message[^"]*"[^>]*>(.*?)<\/div>/gis;

function decodeHtmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function readInput(path) {
  if (path === '-') {
    return fs.readFileSync(0, 'utf8');
  }
  return fs.readFileSync(path, 'utf8');
}

function stripTags(fragment) {
  const t = fragment.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(t).split(/\s+/).filter(Boolean).join(' ');
}

function stripTagsMultiline(fragment) {
  const f = fragment.replace(/<br\s*\/?>/gi, '\n');
  const lines = [];
  for (const line of f.split(/[\r\n]+/)) {
    const t = line.replace(/<[^>]+>/g, ' ');
    const s = decodeHtmlEntities(t).split(/\s+/).filter(Boolean).join(' ');
    if (s) lines.push(s);
  }
  return lines.join('\n');
}

function htmlToSearchablePlain(htmlDoc) {
  let t = htmlDoc.replace(/<script[^>]*>.*?<\/script>/gis, ' ');
  t = t.replace(/<style[^>]*>.*?<\/style>/gis, ' ');
  t = t.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(t).split(/\s+/).filter(Boolean).join(' ');
}

function findSummary(plain) {
  const m = plain.match(SUMMARY_RE);
  return m ? m[0].trim() : null;
}

function parseIssueTitle(titleText) {
  const raw = titleText.split(/\s+/).filter(Boolean).join(' ');
  const m = raw.trim().match(TITLE_RE);
  if (!m) {
    return { severity: null, rule: null, title_raw: raw };
  }
  return {
    severity: m[1].trim(),
    rule: m[2].trim(),
    title_raw: raw,
  };
}

function splitPathLine(pathText) {
  const trimmed = pathText.trim();
  const out = { path_raw: trimmed, file: null, line: null };
  if (!trimmed.includes('#')) return out;
  const hashIdx = trimmed.lastIndexOf('#');
  const filePart = trimmed.slice(0, hashIdx);
  const linePart = trimmed.slice(hashIdx + 1);
  out.file = filePart.trim();
  const lineNum = Number.parseInt(linePart.trim(), 10);
  out.line = Number.isNaN(lineNum) ? null : lineNum;
  return out;
}

function extract(html) {
  const plain = htmlToSearchablePlain(html);
  const summary = findSummary(plain);
  const issues = [];

  for (const m of html.matchAll(ITEM_SEGMENT_RE)) {
    const [, titleHtml, pathHtml, msgHtml] = m;
    const titleText = stripTags(titleHtml);
    if (!titleText.toLowerCase().includes('codecheck')) continue;

    const pathText = stripTags(pathHtml);
    const detail = stripTagsMultiline(msgHtml);
    const meta = parseIssueTitle(titleText);
    const loc = splitPathLine(pathText);

    issues.push({
      severity: meta.severity,
      rule: meta.rule,
      title_raw: meta.title_raw,
      path_raw: loc.path_raw,
      file: loc.file,
      line: loc.line,
      detail,
    });
  }

  return {
    summary,
    issue_count: issues.length,
    issues,
  };
}

function main() {
  const { values } = parseArgs({
    options: {
      input: { type: 'string', short: 'i' },
      output: { type: 'string', short: 'o', default: '-' },
    },
    allowPositionals: false,
  });

  if (!values.input) {
    console.error('缺少参数 -i / --input');
    process.exit(1);
  }

  const html = readInput(values.input);
  const report = extract(html);
  const payload = `${JSON.stringify(report, null, 2)}\n`;

  if (values.output === '-') {
    process.stdout.write(payload);
  } else {
    fs.writeFileSync(values.output, payload, 'utf8');
  }

  console.error(`summary=${report.summary ? 'yes' : 'no'} issues=${report.issue_count}`);
}

main();
