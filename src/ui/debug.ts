import { FPS_SAMPLE_WINDOW } from '../data/balance';

export interface DebugReadout {
  /** Call once per rendered frame with that frame's delta, seconds. */
  update: (frameDelta: number, simTick: number) => void;
  /** Most recent averaged frames per second. */
  fps: () => number;
}

/** Corner readout of fps and sim tick. Developer aid; the M1 overlay extends it. */
export function createDebugReadout(container: HTMLElement): DebugReadout {
  const el = document.createElement('div');
  el.setAttribute('data-testid', 'debug-readout');
  el.style.cssText =
    'position:fixed;top:8px;left:8px;font:12px/1.4 ui-monospace,monospace;color:#cfd6df;' +
    'background:rgba(0,0,0,0.45);padding:4px 8px;border-radius:4px;pointer-events:none;';
  container.appendChild(el);

  let frames = 0;
  let elapsed = 0;
  let fps = 0;

  return {
    update: (frameDelta, simTick) => {
      frames++;
      elapsed += frameDelta;
      if (elapsed < FPS_SAMPLE_WINDOW) return;
      fps = frames / elapsed;
      frames = 0;
      elapsed = 0;
      el.textContent = `${fps.toFixed(1)} fps · tick ${simTick}`;
    },
    fps: () => fps,
  };
}
