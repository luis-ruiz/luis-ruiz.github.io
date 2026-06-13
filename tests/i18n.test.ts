import { describe, it, expect } from 'vitest';
import { es } from '../src/i18n/es';
import { en } from '../src/i18n/en';

describe('i18n translation parity', () => {
  it('all keys in es exist in en', () => {
    const esKeys = collectKeys(es);
    const enKeys = collectKeys(en);

    for (const key of esKeys) {
      expect(enKeys).toContain(key);
    }
  });

  it('all keys in en exist in es', () => {
    const esKeys = collectKeys(es);
    const enKeys = collectKeys(en);

    for (const key of enKeys) {
      expect(esKeys).toContain(key);
    }
  });

  it('no key has an empty string value', () => {
    const emptyKeys = collectLeafValues(es)
      .filter(({ value }) => value === '')
      .map(({ key }) => key);

    expect(emptyKeys, `ES empty keys: ${emptyKeys.join(', ')}`).toEqual([]);

    const emptyEnKeys = collectLeafValues(en)
      .filter(({ value }) => value === '')
      .map(({ key }) => key);

    expect(emptyEnKeys, `EN empty keys: ${emptyEnKeys.join(', ')}`).toEqual([]);
  });

  it('meta.title is non-empty in both languages', () => {
    expect(es.meta.title.length).toBeGreaterThan(0);
    expect(en.meta.title.length).toBeGreaterThan(0);
  });

  it('meta.description is non-empty in both languages', () => {
    expect(es.meta.description.length).toBeGreaterThan(0);
    expect(en.meta.description.length).toBeGreaterThan(0);
  });
});

// Helper: collect all dot-path keys (e.g. ["meta.title", "hero.name", ...])
function collectKeys(
  obj: Record<string, unknown>,
  prefix = '',
): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

// Helper: collect all leaf values with their dot-path keys
function collectLeafValues(
  obj: Record<string, unknown>,
  prefix = '',
): { key: string; value: unknown }[] {
  const entries: { key: string; value: unknown }[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      entries.push(
        ...collectLeafValues(v as Record<string, unknown>, fullKey),
      );
    } else {
      entries.push({ key: fullKey, value: v });
    }
  }
  return entries;
}
