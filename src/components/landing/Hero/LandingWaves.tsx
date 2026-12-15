import { Show, createEffect, createMemo, createSignal, onSettled, untrack } from 'solid-js';
import Deferred, { contentLoader } from '../Deferred';
import type { QualityStep } from '../hooks/useAdaptiveQuality';
import './LandingWaves.css';

export type WaveValues = Record<string, unknown>;

const MODULES = import.meta.glob('/src/content/Backgrounds/GradientWaves/GradientWaves.tsx');
const GRADIENT_WAVES = contentLoader(MODULES, '/src/content/Backgrounds/GradientWaves/GradientWaves.tsx');

const mix = (a: unknown, b: unknown, t: number): unknown => {
  if (typeof b === 'number') return (a as number) + (b - (a as number)) * t;
  if (typeof b !== 'string' || b === a || typeof a !== 'string') return b;
  const from = parseInt(a.slice(1), 16);
  const to = parseInt(b.slice(1), 16);
  const channel = (shift: number) => Math.round(((from >> shift) & 255) * (1 - t) + ((to >> shift) & 255) * t);
  return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, '0')}`;
};

function useWaveFrame(values: () => WaveValues, visible: () => boolean, animate: () => boolean) {
  let current = untrack(values);
  const [frame, setFrame] = createSignal<WaveValues>(current);

  createEffect(
    () => ({ next: values(), visible: visible(), animate: animate() }),
    state => {
      const from = current;
      const target = state.next;
      if (from === target) return;
      if (!state.animate || !state.visible) {
        current = target;
        setFrame(() => target);
        return;
      }
      const keys = Object.keys(target).filter(key => from[key] !== target[key]);
      const start = performance.now();
      let id = 0;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 900);
        const ease = 1 - (1 - t) ** 3;
        const next = t < 1 ? { ...target } : target;
        if (t < 1) {
          for (const key of keys) next[key] = mix(from[key], target[key], ease);
          id = requestAnimationFrame(tick);
        }
        current = next;
        setFrame(() => next);
      };
      id = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(id);
    }
  );

  return frame;
}

export default function LandingWaves(props: {
  values: WaveValues;
  step: QualityStep;
  visible: boolean;
  animate?: boolean;
}) {
  let node: HTMLDivElement | undefined;
  const [failed, setFailed] = createSignal(false);
  const [area, setArea] = createSignal(900000);
  const animate = () => props.animate ?? false;
  const frame = useWaveFrame(
    () => props.values,
    () => props.visible,
    animate
  );
  const dpr = createMemo(() => Math.min(props.step.dpr, Math.sqrt(props.step.pixels / area())));
  const shown = () => (animate() ? frame() : props.values);

  onSettled(() => {
    const el = node;
    if (!el) return;
    const onLoss = () => setFailed(true);
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width && contentRect.height) setArea(contentRect.width * contentRect.height);
    });
    observer.observe(el);
    el.addEventListener('webglcontextlost', onLoss, true);
    return () => {
      observer.disconnect();
      el.removeEventListener('webglcontextlost', onLoss, true);
    };
  });

  return (
    <div
      ref={el => (node = el)}
      class="ln-waves"
      data-fallback={failed() ? '' : undefined}
      style={{ '--horizon': String(props.values.horizonColor), '--wave': String(props.values.waveColor) }}
    >
      <Show when={!failed()}>
        <Deferred load={GRADIENT_WAVES}>
          {GradientWaves => (
            <GradientWaves {...shown()} dpr={dpr()} quality={props.step.quality} intro={true} paused={!props.visible} />
          )}
        </Deferred>
      </Show>
    </div>
  );
}
