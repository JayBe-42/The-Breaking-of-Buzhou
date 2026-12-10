// The layering invariant (PLAN.md §5.2, CLAUDE.md hard rules 1 and 2).
// src/sim/** is headless and deterministic: no three.js, no render or UI layer,
// no browser globals, no wall-clock time, no unseeded randomness.
// Shared by eslint.config.js and tests/unit/lintGuard.test.ts so the test proves
// the exact rule that runs in `npm run lint`. Do not weaken or disable.

/** @type {import('eslint').Linter.Config} */
export const simGuard = {
  name: 'buzhou/sim-layer-guard',
  files: ['src/sim/**'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['three', 'three/*'],
            message: 'src/sim must not import three.js. Emit an event via core/events.ts instead.',
          },
          {
            group: ['**/render', '**/render/**'],
            message: 'src/sim must not import the render layer.',
          },
          {
            group: ['**/ui', '**/ui/**'],
            message: 'src/sim must not import the UI layer.',
          },
        ],
      },
    ],
    'no-restricted-globals': [
      'error',
      { name: 'window', message: 'src/sim is headless: no window.' },
      { name: 'document', message: 'src/sim is headless: no document.' },
      { name: 'performance', message: 'src/sim takes time from the loop accumulator, not performance.now().' },
      { name: 'requestAnimationFrame', message: 'src/sim is stepped by core/loop.ts.' },
    ],
    'no-restricted-properties': [
      'error',
      { object: 'Math', property: 'random', message: 'Use core/rng.ts (seeded PRNG) in src/sim.' },
      { object: 'Date', property: 'now', message: 'src/sim takes time from the loop accumulator.' },
    ],
  },
};
