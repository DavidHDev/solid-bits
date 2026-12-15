import { ArrowUpRight01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { For, Show, createEffect, createMemo, createSignal, onSettled, untrack } from 'solid-js';
import type { JSX } from '@solidjs/web';
import Keyed from '@/components/common/Keyed';
import HugeiconsIcon from '@/components/icons/HugeiconsIcon';
import { SITE_ORIGIN } from '@/constants/cli';
import { isLight } from '@/hooks/useTheme';
import { prefersReducedMotion } from '@/utils/motionPreference';
import { useAdaptiveQuality } from '../hooks/useAdaptiveQuality';
import { useInView } from '../hooks/useInView';
import { LOOK, PRESET_OPTIONS, presetProps } from './gradientLook';
import HeroDots from './HeroDots';
import HeroIntro from './HeroIntro';
import LandingWaves, { type WaveValues } from './LandingWaves';
import './HeroFrame.css';

type Option = { value: string; label: string };
type NumberField = { name: string; min: number; max: number; step: number; label: string; type?: undefined };
type ColorField = { name: string; type: 'color'; label: string };
type Field = NumberField | ColorField;

const ORDER = ['ocean', 'dune', 'dusk', 'silk', 'aurora'];
const OPTIONS = ORDER.map(value => PRESET_OPTIONS.find(option => option.value === value)).filter(
  (option): option is Option => Boolean(option)
);
const FIRST = 'dusk';
const STAGE = { tilt: 40 };
const INSTALL = `npx jsrepo add ${SITE_ORIGIN}/r/GradientWaves`;
const FIELDS: Field[] = [
  { name: 'waveColor', type: 'color', label: 'Wave color' },
  { name: 'amplitude', min: 0, max: 5, step: 0.05, label: 'Amplitude' },
  { name: 'swell', min: 0, max: 40, step: 0.5, label: 'Swell' },
  { name: 'lightAngle', min: -180, max: 180, step: 1, label: 'Light angle' },
  { name: 'speed', min: 0, max: 1.5, step: 0.01, label: 'Speed' }
];
const HINTS = ['amplitude', 'swell'];
const SWATCHES = {
  dark: ['#fb923c', '#fca5a5', '#0aa0ef', '#38bdf8', '#34d399', '#fde68a', '#e5e5e5'],
  light: ['#fb923c', '#f87171', '#0977ae', '#38bdf8', '#34d399', '#facc15', '#a3a3a3']
};
const DOCS_PATH = '/backgrounds/gradient-waves';
const OUTPUT = ['✔ Checking registry.', '✔ Created 2 files.'];
const CYCLE_MS = 6000;

const lookFor = (preset: string, light: boolean): WaveValues => ({
  ...(presetProps(preset, { light, defaults: LOOK }) as WaveValues),
  ...STAGE
});

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const decimals = (step: number) => (String(step).split('.')[1] || '').length;

const roundTo = (value: number, step: number) => Number((Math.round(value / step) * step).toFixed(decimals(step)));

const buildDocsUrl = (current: WaveValues, defaults: WaveValues) => {
  const params = new URLSearchParams();
  Object.keys(current).forEach(key => {
    if (JSON.stringify(current[key]) === JSON.stringify(defaults[key])) return;
    const value = current[key];
    if (typeof value === 'string' && value.startsWith('#')) params.set(key, value.replace(/^#/, ''));
    else params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `${DOCS_PATH}?${query}` : DOCS_PATH;
};

function useDismiss(ref: () => HTMLElement | undefined, open: () => boolean, close: () => void) {
  createEffect(open, isOpen => {
    if (!isOpen) return;
    const onDown = (event: PointerEvent) => {
      if (!ref()?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  });
}

function ScrubNumber(props: { value: number; field: NumberField; onChange: (value: number) => void }) {
  let drag: { x: number; value: number } | null = null;
  const [active, setActive] = createSignal(false);
  const range = () => props.field.max - props.field.min;

  const down = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, value: props.value };
    setActive(true);
  };
  const move = (event: PointerEvent) => {
    if (!drag) return;
    const delta = ((event.clientX - drag.x) / 260) * range();
    props.onChange(roundTo(clamp(drag.value + delta, props.field.min, props.field.max), props.field.step));
  };
  const up = () => {
    drag = null;
    setActive(false);
  };
  const key = (event: KeyboardEvent) => {
    const direction = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[
      event.key
    ];
    if (!direction) return;
    event.preventDefault();
    const amount = props.field.step * (event.shiftKey ? 10 : 1) * direction;
    props.onChange(roundTo(clamp(props.value + amount, props.field.min, props.field.max), props.field.step));
  };

  return (
    <span
      class="lh-scrub lh-value"
      role="slider"
      tabindex={0}
      aria-label={props.field.label}
      aria-valuemin={props.field.min}
      aria-valuemax={props.field.max}
      aria-valuenow={props.value}
      data-active={active() ? '' : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
    >
      {roundTo(props.value, props.field.step)}
    </span>
  );
}

function ScrubColor(props: { value: string; swatches: string[]; label: string; onChange: (value: string) => void }) {
  const [open, setOpen] = createSignal(false);
  let el: HTMLSpanElement | undefined;
  useDismiss(
    () => el,
    open,
    () => setOpen(false)
  );

  return (
    <span class="lh-color" ref={node => (el = node)}>
      <button
        type="button"
        class="lh-scrub lh-value"
        aria-label={props.label}
        aria-expanded={open() ? 'true' : 'false'}
        onClick={() => setOpen(current => !current)}
      >
        <i style={{ background: props.value }} />
        {`"${props.value}"`}
      </button>
      <Show when={open()}>
        <span class="lh-swatches">
          <For each={props.swatches}>
            {color => (
              <button
                type="button"
                aria-label={color}
                aria-pressed={color.toLowerCase() === String(props.value).toLowerCase() ? 'true' : 'false'}
                style={{ '--swatch': color }}
                onClick={() => props.onChange(color)}
              />
            )}
          </For>
        </span>
      </Show>
    </span>
  );
}

function Window(props: {
  title: string;
  class: string;
  depth: number;
  status?: JSX.Element;
  action?: JSX.Element;
  children?: JSX.Element;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
}) {
  let offset = { x: 0, y: 0 };
  let drag: { x: number; y: number } | null = null;

  const down = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    if (event.button !== 0 || (event.target as Element).closest('button')) return;
    if (window.matchMedia('(max-width: 768px)').matches) return;
    drag = { x: event.clientX - offset.x, y: event.clientY - offset.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    if (!drag) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    offset = { x, y };
    event.currentTarget.parentElement!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const up = () => {
    drag = null;
  };

  return (
    <div
      class={`lh-window ${props.class}`}
      data-depth={props.depth}
      onPointerEnter={() => props.onPointerEnter?.()}
      onPointerLeave={() => props.onPointerLeave?.()}
    >
      <div class="lh-window-bar" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {props.title}
        {props.action}
      </div>
      <div class="lh-well">{props.children}</div>
      <Show when={props.status}>
        <div class="lh-window-status">{props.status}</div>
      </Show>
    </div>
  );
}

function CopyCommand() {
  const [copied, setCopied] = createSignal(false);
  const copy = () => {
    navigator.clipboard?.writeText(INSTALL);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };
  return (
    <button type="button" class="lh-window-action" onClick={copy} aria-label="Copy install command">
      <HugeiconsIcon icon={copied() ? Tick02Icon : Copy01Icon} size={13} strokeWidth={1.8} />
    </button>
  );
}

function Terminal(props: { reduced: boolean }) {
  const [ref, visible] = useInView('0px');
  let started = false;
  const startReduced = untrack(() => props.reduced);
  const [typed, setTyped] = createSignal(startReduced ? INSTALL.length : 0);
  const [shown, setShown] = createSignal(startReduced ? OUTPUT.length : 0);
  const done = () => shown() >= OUTPUT.length;

  createEffect(
    () => ({ reduced: props.reduced, visible: visible() }),
    state => {
      if (untrack(done)) return;
      if (state.reduced || (!state.visible && started)) {
        setTyped(INSTALL.length);
        setShown(OUTPUT.length);
        return;
      }
      if (!state.visible) return;
      started = true;
      let timer = 0;
      const later = (fn: () => void, ms: number) => {
        timer = window.setTimeout(fn, ms);
      };
      const reveal = (count: number) => {
        setShown(count);
        if (count < OUTPUT.length) later(() => reveal(count + 1), 560);
      };
      const type = (count: number) => {
        setTyped(count);
        if (count < INSTALL.length) later(() => type(count + 1), 18 + ((count * 37) % 29));
        else later(() => reveal(1), 480);
      };
      later(() => type(1), 1500);
      return () => window.clearTimeout(timer);
    }
  );

  const typing = () => typed() < INSTALL.length;

  return (
    <div class="lh-term" ref={ref}>
      <div class="lh-term-line">
        <span class="lh-term-prompt">$</span> {INSTALL.slice(0, typed())}
        <Show when={typing() && typed() > 0}>
          <span class="lh-caret" />
        </Show>
        <span class="lh-term-rest">{INSTALL.slice(typed())}</span>
      </div>
      <For each={OUTPUT}>
        {(line, index) => (
          <div class="lh-term-line lh-term-out" data-shown={index() < shown() ? '' : undefined}>
            <span class="lh-term-ok">{line.slice(0, 1)}</span>
            {line.slice(1)}
            <Show when={done() && visible() && index() === OUTPUT.length - 1}>
              <span class="lh-caret lh-caret--idle" />
            </Show>
          </div>
        )}
      </For>
    </div>
  );
}

function useParallax(stage: () => HTMLElement | undefined, enabled: () => boolean) {
  createEffect(enabled, on => {
    const node = stage();
    if (!node || !on) return;
    const desktop = window.matchMedia('(min-width: 769px)');
    const layers = Array.from(node.querySelectorAll<HTMLElement>('[data-depth]'), layer => ({
      node: layer,
      x: Number(layer.dataset.depth),
      y: Number(layer.dataset.depthY ?? layer.dataset.depth)
    }));
    let frame = 0;
    let last = 0;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      const ease = 1 - Math.exp(-dt / 220);
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      for (const layer of layers) {
        layer.node.style.translate = `${(x * layer.x).toFixed(2)}px ${(y * layer.y).toFixed(2)}px`;
      }
      const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.002;
      last = moving ? now : 0;
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !desktop.matches) return;
      tx = event.clientX / window.innerWidth - 0.5;
      ty = event.clientY / window.innerHeight - 0.5;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
      for (const layer of layers) layer.node.style.translate = '';
    };
  });
}

export default function Hero() {
  const [preset, setPreset] = createSignal(FIRST);
  const [edits, setEdits] = createSignal<WaveValues | null>(null);
  const values = createMemo<WaveValues>(() => ({ ...lookFor(preset(), isLight()), ...edits() }));
  const [stageRef, visible] = useInView('0px');
  let stageEl: HTMLDivElement | undefined;
  const hover = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = prefersReducedMotion;
  const step = useAdaptiveQuality(() => visible() && !reduced());
  const [auto, setAuto] = createSignal(true);
  const [hold, setHold] = createSignal(false);
  const [mounted, setMounted] = createSignal(false);
  useParallax(
    () => stageEl,
    () => mounted() && visible() && hover && !reduced() && !step().lite
  );

  onSettled(() => {
    setMounted(true);
  });

  const pick = (value: string) => {
    setAuto(false);
    setEdits(null);
    setPreset(value);
  };

  const set = (name: string, value: unknown) => {
    setAuto(false);
    setEdits(current => ({ ...current, [name]: value }));
  };

  createEffect(
    () => ({ auto: auto(), hold: hold(), visible: visible(), preset: preset(), reduced: reduced() }),
    state => {
      if (!state.auto || state.hold || !state.visible || state.reduced) return;
      const timer = window.setTimeout(() => {
        const index = OPTIONS.findIndex(option => option.value === state.preset);
        setPreset(OPTIONS[(index + 1) % OPTIONS.length].value);
      }, CYCLE_MS);
      return () => window.clearTimeout(timer);
    }
  );

  const presets = createMemo(() => {
    const light = isLight();
    return OPTIONS.map(option => {
      const look = lookFor(option.value, light);
      return {
        ...option,
        colors: [look.horizonColor, look.waveColor, look.crestColor] as string[],
        hint: HINTS.map(name => `${name} ${look[name]}`).join(' · ')
      };
    });
  });

  const activeIndex = () => (edits() ? -1 : OPTIONS.findIndex(option => option.value === preset()));

  const docsUrl = createMemo(() => {
    const current = values();
    return buildDocsUrl(
      Object.fromEntries(FIELDS.map(field => [field.name, current[field.name]]).concat([['tilt', STAGE.tilt]])),
      LOOK as WaveValues
    );
  });

  return (
    <section class="ln-hero lh" style={{ '--lh-accent': String(values().waveColor) }}>
      <HeroDots motion={!reduced() && !step().lite} hover={hover} values={values()} />
      <div class="lh-inner">
        <HeroIntro />

        <div
          class="lh-stage"
          ref={el => {
            stageEl = el;
            stageRef(el);
          }}
        >
          <div class="lh-art" data-depth="-12" data-depth-y="-9" aria-hidden="true">
            <Keyed token={reduced()}>
              {() => (
                <LandingWaves values={values()} step={step()} visible={visible()} animate={!edits() && !reduced()} />
              )}
            </Keyed>
          </div>

          <Window depth={10} title="Terminal" class="lh-terminal" action={<CopyCommand />}>
            <Terminal reduced={reduced()} />
          </Window>

          <Window depth={14} title="Hero.tsx" class="lh-code">
            <pre class="lh-pre">
              <code>
                <span class="lh-line">
                  <span class="lh-kw">import</span> GradientWaves <span class="lh-kw">from</span>{' '}
                  <span class="lh-str">'./GradientWaves'</span>;
                </span>
                <span class="lh-line"> </span>
                <span class="lh-line">
                  <span class="lh-kw">export default function</span> Hero() {'{'}
                </span>
                <span class="lh-line">
                  {'  '}
                  <span class="lh-kw">return</span> (
                </span>
                <span class="lh-line">{'    '}&lt;GradientWaves</span>
                <For each={FIELDS}>
                  {field => (
                    <span class="lh-line">
                      {'      '}
                      <span class="lh-attr">{field.name}</span>
                      <span class="lh-punc">=</span>
                      <Show
                        when={field.type === 'color'}
                        fallback={
                          <>
                            <span class="lh-punc">{'{'}</span>
                            <ScrubNumber
                              value={Number(values()[field.name])}
                              field={field as NumberField}
                              onChange={value => set(field.name, value)}
                            />
                            <span class="lh-punc">{'}'}</span>
                          </>
                        }
                      >
                        <ScrubColor
                          value={String(values()[field.name])}
                          label={field.label}
                          swatches={SWATCHES[isLight() ? 'light' : 'dark']}
                          onChange={value => set(field.name, value)}
                        />
                      </Show>
                    </span>
                  )}
                </For>
                <span class="lh-line">{'    '}/&gt;</span>
                <span class="lh-line">{'  '});</span>
                <span class="lh-line">{'}'}</span>
              </code>
            </pre>
          </Window>

          <Window
            depth={22}
            title="Presets"
            class="lh-presets"
            onPointerEnter={() => setHold(true)}
            onPointerLeave={() => setHold(false)}
            status={
              <a href={docsUrl()} class="lh-studio">
                Open in the docs
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.8} />
              </a>
            }
          >
            <div class="lh-preset-list" role="radiogroup" aria-label="Presets">
              <span
                class="lh-preset-thumb"
                aria-hidden="true"
                data-hidden={activeIndex() < 0 ? '' : undefined}
                style={{ '--i': String(Math.max(0, activeIndex())) }}
              />
              <For each={presets()}>
                {option => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!edits() && preset() === option.value ? 'true' : 'false'}
                    class="lh-preset"
                    onClick={() => pick(option.value)}
                  >
                    <span class="lh-preset-swatches" aria-hidden="true">
                      <For each={option.colors}>{color => <i style={{ background: color }} />}</For>
                    </span>
                    <span class="lh-preset-name">{option.label}</span>
                    <span class="lh-preset-hint">{option.hint}</span>
                  </button>
                )}
              </For>
            </div>
          </Window>
        </div>
      </div>
    </section>
  );
}
