import fs from 'fs';
import path from 'path';

const LOCALES_DIR = path.resolve('public/locales');
const langs = ['zh-CN', 'en-US'];

function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

const sampleDir = path.join(LOCALES_DIR, langs[0]);
if (!fs.existsSync(sampleDir)) {
  console.error(`Locales directory not found: ${sampleDir}`);
  process.exit(1);
}

const namespaces = fs.readdirSync(sampleDir)
  .filter(f => f.endsWith('.json'))
  .map(f => f.replace('.json', ''));

let hasError = false;

for (const ns of namespaces) {
  const keySets = {};
  for (const lang of langs) {
    const fp = path.join(LOCALES_DIR, lang, `${ns}.json`);
    if (!fs.existsSync(fp)) {
      console.error(`MISSING FILE: ${fp}`);
      hasError = true;
      continue;
    }
    try {
      const content = JSON.parse(fs.readFileSync(fp, 'utf-8'));
      keySets[lang] = new Set(flattenKeys(content));
    } catch (e) {
      console.error(`INVALID JSON: ${fp} — ${e.message}`);
      hasError = true;
    }
  }

  if (!keySets['zh-CN'] || !keySets['en-US']) continue;

  const zhOnly = [...keySets['zh-CN']].filter(k => !keySets['en-US'].has(k));
  const enOnly = [...keySets['en-US']].filter(k => !keySets['zh-CN'].has(k));

  if (zhOnly.length) { console.warn(`${ns}: zh-CN extra keys:`, zhOnly); hasError = true; }
  if (enOnly.length) { console.warn(`${ns}: en-US extra keys:`, enOnly); hasError = true; }
}

process.exit(hasError ? 1 : 0);