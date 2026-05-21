#!/usr/bin/env bun
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const snippetsDir = join(root, 'public', 'snippets');
const indexPath = join(snippetsDir, 'index.json');

interface IndexEntry {
  id: string;
  category: string;
  tags: string[];
  source: {
    repo: string;
    path: string;
    url: string;
    sha: string;
    license: string;
  };
  lines: number;
  title?: string;
}

const ALLOWED_LICENSES = ['MIT', 'BSD-3-Clause', 'Apache-2.0', 'MPL-2.0'];

function fail(msg: string): never {
  console.error(`  ✗ ${msg}`);
  process.exit(1);
}

function ok(msg: string): void {
  console.log(`  ✓ ${msg}`);
}

if (!existsSync(indexPath)) fail(`Missing ${indexPath}`);

let raw: { snippets: IndexEntry[] };
try {
  raw = JSON.parse(readFileSync(indexPath, 'utf8'));
} catch (e) {
  fail(`Cannot parse index.json: ${(e as Error).message}`);
}

if (!Array.isArray(raw.snippets)) fail('index.json must have a "snippets" array');
ok(`index.json parsed (${raw.snippets.length} entries)`);

const seenIds = new Set<string>();

for (const entry of raw.snippets) {
  // Required fields
  for (const field of ['id', 'category', 'tags', 'source', 'lines']) {
    if (!(field in entry)) fail(`Entry missing field "${field}": ${JSON.stringify(entry)}`);
  }

  if (seenIds.has(entry.id)) fail(`Duplicate snippet id: ${entry.id}`);
  seenIds.add(entry.id);

  if (!ALLOWED_LICENSES.includes(entry.source.license)) {
    fail(`Disallowed license "${entry.source.license}" for ${entry.id}`);
  }

  const filePath = join(snippetsDir, entry.category, `${entry.id}.json`);
  if (!existsSync(filePath)) fail(`Missing snippet file: ${filePath}`);

  let snippet: IndexEntry & { code: string };
  try {
    snippet = JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (e) {
    fail(`Cannot parse ${filePath}: ${(e as Error).message}`);
  }

  if (snippet.id !== entry.id) {
    fail(`File id "${snippet.id}" does not match index id "${entry.id}"`);
  }
  if (typeof snippet.code !== 'string' || snippet.code.length === 0) {
    fail(`Snippet ${entry.id} has empty "code" field`);
  }
  if (!snippet.code.endsWith('\n')) {
    fail(`Snippet ${entry.id} must end with a trailing newline`);
  }
  const actualLines = snippet.code.split('\n').length - 1;
  if (actualLines !== entry.lines) {
    fail(
      `Snippet ${entry.id}: lines ${entry.lines} in index vs ${actualLines} in file`,
    );
  }
  if (actualLines < 3 || actualLines > 60) {
    fail(`Snippet ${entry.id}: ${actualLines} lines is outside the 3–60 range`);
  }

  ok(`${entry.id} (${actualLines} lines, ${entry.source.license})`);
}

console.log(`\nAll ${raw.snippets.length} snippets valid.`);
