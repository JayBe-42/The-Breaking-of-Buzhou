// Every tunable number in the game lives here (CLAUDE.md rule 3).
// 1 unit = 1 metre. Each constant states its unit.

// ── Simulation loop (PLAN.md §5.1) ──────────────────────────────────────────
/** Simulation rate, Hz. */
export const SIM_HZ = 60;
/** Fixed simulation step, seconds. */
export const SIM_DT = 1 / SIM_HZ;
/** Most sim steps run in one rendered frame (spiral-of-death guard), count. */
export const MAX_SIM_STEPS = 5;
/** Longest frame delta the loop will accept, seconds. Longer hitches are clamped. */
export const MAX_FRAME_DELTA = 0.25;

// ── World (PLAN.md §6.1, §6.2) ─────────────────────────────────────────────
/** Gravity along y, m/s². Deliberately exaggerated for platformer feel. */
export const GRAVITY = -25;
/** Half-extent of the square ground slab in x and z, m. */
export const GROUND_HALF_EXTENT = 40;
/** Half-thickness of the ground slab, m. Top surface sits at y = 0. */
export const GROUND_HALF_THICKNESS = 0.5;

// ── M0 test capsule (PLAN.md §6.1 collider) ────────────────────────────────
/** Capsule radius, m. */
export const CAPSULE_RADIUS = 0.35;
/** Capsule cylinder half-height, m. Total height = 2 × (half-height + radius) = 1.8 m. */
export const CAPSULE_HALF_HEIGHT = 0.55;
/** Capsule centre height at spawn, m. It drops to rest at radius + half-height. */
export const CAPSULE_SPAWN_Y = 3;

/** Capsule mesh segments around its circumference, count. */
export const CAPSULE_RADIAL_SEGMENTS = 24;
/** Capsule mesh segments per hemispherical cap, count. */
export const CAPSULE_CAP_SEGMENTS = 8;

// ── Camera (PLAN.md §7 rest pose; the spring rig arrives in M1+) ────────────
/** Vertical field of view, degrees. */
export const CAMERA_FOV = 45;
/** Near clip plane, m. */
export const CAMERA_NEAR = 0.1;
/** Far clip plane, m. */
export const CAMERA_FAR = 200;
/** Height of the look-at target above the player's feet, m (§7 lead target y). */
export const CAMERA_LOOK_HEIGHT = 0.8;
/** Camera offset above the look-at target, m (§7 cameraGoal y). */
export const CAMERA_OFFSET_Y = 2.5;
/** Camera distance from the play plane along +z, m (§7 cameraGoal z). */
export const CAMERA_OFFSET_Z = 14;

// ── Greybox look ───────────────────────────────────────────────────────────
/** Ground colour, sRGB hex. */
export const GROUND_COLOUR = 0x808080;
/** Capsule colour, sRGB hex. */
export const CAPSULE_COLOUR = 0xb0b0b0;
/** Background clear colour, sRGB hex. */
export const BACKGROUND_COLOUR = 0x1f2329;
/** Hemisphere light sky colour, sRGB hex. */
export const HEMI_SKY_COLOUR = 0xdde4ee;
/** Hemisphere light ground colour, sRGB hex. */
export const HEMI_GROUND_COLOUR = 0x3a3a3a;
/** Hemisphere light intensity, unitless (three.js physically based scale). */
export const HEMI_INTENSITY = 1.2;
/** Key light colour, sRGB hex. */
export const KEY_LIGHT_COLOUR = 0xffffff;
/** Key light intensity, unitless. */
export const KEY_LIGHT_INTENSITY = 2.2;
/** Key light position relative to origin, m. */
export const KEY_LIGHT_POSITION = { x: 6, y: 12, z: 8 } as const;
/** Shadow map resolution, px per side. */
export const SHADOW_MAP_SIZE = 1024;
/** Half-extent of the key light's orthographic shadow frustum, m. */
export const SHADOW_HALF_EXTENT = 12;
/** Most device pixels per CSS pixel the renderer will draw, ratio. */
export const MAX_PIXEL_RATIO = 2;

// ── Debug ─────────────────────────────────────────────────────────────────
/** Window over which the debug readout averages fps, seconds. */
export const FPS_SAMPLE_WINDOW = 1;
