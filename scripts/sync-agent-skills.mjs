#!/usr/bin/env node
/**
 * Agent Skills Discovery RFC 0.2.0 — keeps
 * `public/.well-known/agent-skills/index.json` in sync with the real
 * `public/.well-known/agent-skills/<name>/SKILL.md` artifacts.
 *
 * Usage:
 *   node scripts/sync-agent-skills.mjs           # regenerate index.json
 *   node scripts/sync-agent-skills.mjs --check   # fail if index.json is stale
 *
 * Only `type: "skill-md"` entries are generated: every directory under
 * `agent-skills/` must contain a single `SKILL.md` with YAML frontmatter whose
 * `name` matches the directory and whose `description` is non-empty (<= 1024).
 * `digest` is the SHA-256 of the exact raw bytes served at `url`.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKILLS_DIR = join(ROOT, 'public/.well-known/agent-skills');
const INDEX_PATH = join(SKILLS_DIR, 'index.json');
const ORIGIN = 'https://tooltician.com';
export const SCHEMA_URI = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';
export const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseSkillFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(normalized);
  if (!match) throw new Error('missing YAML frontmatter');
  const fields = {};
  for (const line of match[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`unsupported frontmatter line: ${line}`);
    let value = kv[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    fields[kv[1]] = value;
  }
  return fields;
}

export function buildSkillsIndex({ skillsDir = SKILLS_DIR, origin = ORIGIN } = {}) {
  if (!existsSync(skillsDir)) throw new Error(`skills directory not found: ${skillsDir}`);
  const skills = [];
  const dirs = readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  for (const dir of dirs) {
    const artifactPath = join(skillsDir, dir, 'SKILL.md');
    if (!existsSync(artifactPath)) throw new Error(`${dir}/SKILL.md is missing`);
    const raw = readFileSync(artifactPath);
    let fields;
    try {
      fields = parseSkillFrontmatter(raw.toString('utf8'));
    } catch (error) {
      throw new Error(`${dir}/SKILL.md: ${error.message}`);
    }
    if (!fields.name) throw new Error(`${dir}/SKILL.md: frontmatter name is required`);
    if (!SKILL_NAME_RE.test(fields.name) || fields.name.length > 64) {
      throw new Error(`${dir}/SKILL.md: invalid name "${fields.name}"`);
    }
    if (fields.name !== dir) {
      throw new Error(`${dir}/SKILL.md: frontmatter name "${fields.name}" must match directory`);
    }
    if (!fields.description || fields.description.length > 1024) {
      throw new Error(`${dir}/SKILL.md: description is required and must be <= 1024 chars`);
    }
    const digest = `sha256:${createHash('sha256').update(raw).digest('hex')}`;
    skills.push({
      name: fields.name,
      type: 'skill-md',
      description: fields.description,
      url: `${origin}/.well-known/agent-skills/${fields.name}/SKILL.md`,
      digest,
    });
  }

  if (skills.length === 0) throw new Error('no skills found to index');
  return { $schema: SCHEMA_URI, skills };
}

export function serializeSkillsIndex(index) {
  return `${JSON.stringify(index, null, 2)}\n`;
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const serialized = serializeSkillsIndex(buildSkillsIndex());
  if (checkOnly) {
    const current = existsSync(INDEX_PATH) ? readFileSync(INDEX_PATH, 'utf8') : null;
    if (current !== serialized) {
      console.error('FAIL: public/.well-known/agent-skills/index.json is stale.');
      console.error('Run: node scripts/sync-agent-skills.mjs');
      process.exit(1);
    }
    console.log('PASS: agent-skills index.json matches SKILL.md artifacts');
    return;
  }
  writeFileSync(INDEX_PATH, serialized);
  const count = JSON.parse(serialized).skills.length;
  console.log(`Wrote ${INDEX_PATH} (${count} skill${count === 1 ? '' : 's'})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
