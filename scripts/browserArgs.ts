/**
 * Chromium flags for WebGL in headless runs (local and CI). Shared by
 * playwright.config.ts and scripts/shot.ts so both render the same way.
 * SwiftShader is a CPU WebGL implementation: no GPU needed on CI runners.
 */
export const HEADLESS_WEBGL_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

/** Viewport for smoke tests and regression shots, CSS px. */
export const SHOT_VIEWPORT = { width: 1280, height: 720 } as const;
