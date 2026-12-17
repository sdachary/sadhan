import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import manifest from '../db/migrations/version.json';
import { REQUIRED_SCHEMA_VERSION, pendingMigrations } from '../src/lib/db/schema';

const DIR = path.resolve(__dirname, '../db/migrations');
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort();

describe('db migrations', () => {
  it('lists every migration file in the manifest and nothing else', () => {
    expect(manifest.migrations.map((m) => m.file).sort()).toEqual(files);
  });

  it('keeps each manifest version in step with its file prefix', () => {
    for (const m of manifest.migrations) {
      expect(m.version, m.file).toBe(Number(m.file.split('-')[0]));
    }
  });

  it('stamps the manifest version as the highest migration', () => {
    const highest = Math.max(...manifest.migrations.map((m) => m.version));
    expect(manifest.schemaVersion).toBe(highest);
    expect(REQUIRED_SCHEMA_VERSION).toBe(manifest.schemaVersion);
  });

  it('reports what is pending for a given database version', () => {
    const all = manifest.migrations.map((m) => m.file);
    expect(pendingMigrations(0)).toEqual(all);
    expect(pendingMigrations(null)).toEqual(all);
    expect(pendingMigrations(manifest.schemaVersion)).toEqual([]);
  });
});
