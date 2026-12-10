import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';
import { simGuard } from '../../eslint/simGuard.js';

// Proves the sim-layer guard (PLAN.md §5.2) is wired, using the same config object
// that eslint.config.js spreads in.
const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } },
    simGuard,
  ],
});

async function ruleIds(code: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => m.ruleId ?? 'fatal');
}

const violations: Record<string, string> = {
  'three import': "import * as THREE from 'three';",
  'three subpath import': "import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';",
  'render import': "import { draw } from '../render/scene';",
  'ui import': "import { hud } from '../../ui/hud';",
  'window global': 'export const w = window.innerWidth;',
  'document global': 'export const d = document.body;',
  'performance global': 'export const t = performance.now();',
  'Math.random': 'export const r = Math.random();',
  'Date.now': 'export const n = Date.now();',
};

describe('sim-layer lint guard', () => {
  for (const [label, code] of Object.entries(violations)) {
    it(`rejects ${label} in src/sim`, async () => {
      const ids = await ruleIds(code, 'src/sim/enemies/example.ts');
      expect(ids.length).toBe(1);
      expect(ids[0]).toMatch(/^no-restricted-/);
    });

    it(`allows ${label} outside src/sim`, async () => {
      expect(await ruleIds(code, 'src/render/example.ts')).toEqual([]);
    });
  }

  it('allows core and data imports in src/sim', async () => {
    const code = "import { SIM_DT } from '../data/balance';\nimport { createRng } from '../core/rng';";
    expect(await ruleIds(code, 'src/sim/world.ts')).toEqual([]);
  });
});
