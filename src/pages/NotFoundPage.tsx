import {
  For,
  Loading,
  Show,
  createEffect,
  createMemo,
  createSignal,
  lazy,
  onSettled,
  untrack,
  type Component
} from 'solid-js';
import { Dynamic } from '@solidjs/web';
import { useLocation, useNavigate } from '@solidjs/router';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import HugeiconsIcon from '@/components/icons/HugeiconsIcon';
import Navbar from '@/components/landing/Navbar/Navbar';
import useReducedMotion from '@/hooks/useReducedMotion';
import { colorMode } from '@/hooks/useTheme';
import Keyed from '@/components/common/Keyed';
import { findComponentBySlug, suggestComponents } from '@/utils/routeMatch';
import markup from '@/assets/svg/404.svg?raw';
import '@/css/not-found.css';

const MARK_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
const MARK_VIEWBOX = markup.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 1897 742';
const MARK_PATH = markup.match(/ d="([^"]+)"/)?.[1] ?? '';
const STAGE_SCALE = 0.56;

const PALETTES = {
  dark: { color: '#f2f4f7', glowColor: '#b1b5bc', bend: 0.5, glow: 0.2 },
  light: { color: '#24262a', glowColor: '#74767a', bend: 0.45, glow: 0.42 }
};

const CATEGORY_LINKS = [
  { label: 'Text Animations', to: '/c/text-animations' },
  { label: 'Animations', to: '/c/animations' },
  { label: 'Components', to: '/c/components' },
  { label: 'Backgrounds', to: '/c/backgrounds' },
  { label: 'Micro', to: '/c/micro' }
];

const BOOT: [number, number][] = [
  [420, 0.55],
  [500, 0.04],
  [760, 0.38],
  [820, 0],
  [1080, 1]
];
const BROWNOUT: [number, number][] = [
  [0, 0.62],
  [80, 1],
  [170, 0.8],
  [240, 1]
];

type ElectricLogoComponent = Component<Record<string, unknown>>;

const electricModules = import.meta.glob<{ default: ElectricLogoComponent }>(
  '../content/Animations/ElectricLogo/ElectricLogo.tsx'
);
const electricLoader = Object.values(electricModules)[0];
const ElectricLogo = electricLoader ? lazy(electricLoader) : null;

function EmbeddedNotFound() {
  const location = useLocation();
  const suggestions = createMemo(() => suggestComponents(location.pathname.split('/').filter(Boolean).pop() ?? ''));

  return (
    <div class="category-page">
      <div class="docs-not-found">
        <p class="docs-not-found-title">Not found</p>
        <p class="docs-not-found-text">The link may be broken, or the page may have moved.</p>
        <Show when={suggestions().length > 0}>
          <nav class="sb-not-found-suggest" aria-label="Suggested components">
            <span>Did you mean</span>
            <For each={suggestions()}>
              {item => (
                <a href={item.path}>
                  {item.name} <span>{item.category}</span>
                </a>
              )}
            </For>
          </nav>
        </Show>
        <a href="/get-started/index" class="docs-pill-button">
          Browse components
        </a>
      </div>
    </div>
  );
}

function FullNotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const palette = createMemo(() => PALETTES[colorMode()]);
  const reducedMotion = useReducedMotion();
  const [entering, setEntering] = createSignal(!untrack(reducedMotion));
  const [power, setPower] = createSignal(untrack(reducedMotion) ? 1 : 0);
  let stageEl: HTMLDivElement | undefined;
  let titleEl: HTMLHeadingElement | undefined;
  let timers: ReturnType<typeof setTimeout>[] = [];
  let brownoutTimer: ReturnType<typeof setTimeout> | undefined;
  let lit = false;
  let reduced = untrack(reducedMotion);

  const segments = createMemo(() => location.pathname.split('/').filter(Boolean));
  const lastSegment = createMemo(() => segments()[segments().length - 1] || '');
  const suggestions = createMemo(() => suggestComponents(lastSegment()));

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  const play = (sequence: [number, number][]) => {
    clearTimers();
    sequence.forEach(([at, level]) => {
      timers.push(setTimeout(() => setPower(level), at));
    });
  };

  const scheduleBrownout = () => {
    clearTimeout(brownoutTimer);
    if (!lit || reduced) return;
    brownoutTimer = setTimeout(
      () => {
        play(BROWNOUT);
        scheduleBrownout();
      },
      10000 + Math.random() * 9000
    );
  };

  createEffect(
    () => [power() === 1, reducedMotion()] as const,
    ([isLit, isReduced]) => {
      lit = isLit;
      reduced = isReduced;
      if (isLit) scheduleBrownout();
    }
  );

  createEffect(
    () => {
      const parts = segments();
      if (parts.length !== 1) return null;
      const direct = findComponentBySlug(parts[0]);
      return direct ? `${direct.path}${location.search}${location.hash}` : null;
    },
    target => {
      if (target) navigate(target, { replace: true });
    }
  );

  createEffect(reducedMotion, isReduced => {
    if (isReduced) {
      setEntering(false);
      return;
    }
    const enteringTimer = setTimeout(() => setEntering(false), 1900);
    return () => clearTimeout(enteringTimer);
  });

  createEffect(
    () => [entering(), reducedMotion()] as const,
    ([isEntering, isReduced]) => {
      if (isEntering && !isReduced) play(BOOT);
      else {
        clearTimers();
        setPower(1);
      }
    }
  );

  onSettled(() => {
    let resizeObserver: ResizeObserver | null = null;
    const stage = stageEl;
    const title = titleEl;
    if (stage && title) {
      const sync = () => stage.style.setProperty('--nf-glyph-w', `${title.offsetWidth}px`);
      sync();
      resizeObserver = new ResizeObserver(sync);
      resizeObserver.observe(title);
    }

    return () => {
      clearTimers();
      clearTimeout(brownoutTimer);
      resizeObserver?.disconnect();
    };
  });

  return (
    <div class="nf" data-entering={entering() ? '' : undefined}>
      <Navbar showDocs />

      <main class="nf-main">
        <div class="nf-default">
          <div ref={el => (stageEl = el)} class="nf-stage" style={{ '--nf-scale': STAGE_SCALE }} aria-hidden="true">
            <div class="nf-sign">
              <svg class="nf-tubes" viewBox={MARK_VIEWBOX} preserveAspectRatio="xMidYMid meet">
                <path d={MARK_PATH} />
              </svg>
              <Show when={ElectricLogo}>
                <Loading fallback={null}>
                  <Keyed token={reducedMotion()}>
                    {() => (
                      <Dynamic
                        component={ElectricLogo!}
                        src={MARK_SRC}
                        theme={colorMode()}
                        color={palette().color}
                        glowColor={palette().glowColor}
                        bend={palette().bend}
                        glow={palette().glow}
                        intensity={power()}
                        interactive={!reducedMotion()}
                        speed={reducedMotion() ? 0 : 1.8}
                        arcs={reducedMotion() ? 0 : 0.55}
                        flicker={reducedMotion() ? 0 : 0.3}
                        scale={STAGE_SCALE}
                        thickness={1.6}
                        cursorRadius={90}
                      />
                    )}
                  </Keyed>
                </Loading>
              </Show>
            </div>
          </div>

          <h1 ref={el => (titleEl = el)} class="nf-title">
            <span class="nf-sr-only">404. </span>
            This page doesn’t exist
          </h1>
          <p class="nf-lede">The link may be broken, or the page may have moved.</p>

          <Show when={suggestions().length > 0}>
            <nav class="nf-suggest" aria-label="Suggested components">
              <span class="nf-suggest-label">Did you mean</span>
              <For each={suggestions()}>
                {item => (
                  <a href={item.path} class="nf-suggest-link">
                    <span class="nf-suggest-name">{item.name}</span>
                    <span class="nf-suggest-category">{item.category}</span>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={1.8} class="nf-suggest-arrow" />
                  </a>
                )}
              </For>
            </nav>
          </Show>

          <a href="/get-started/index" class="nf-btn">
            Browse components
          </a>
        </div>
      </main>

      <nav class="nf-categories" aria-label="Categories">
        <For each={CATEGORY_LINKS}>
          {(link, index) => (
            <a href={link.to} style={{ '--nf-order': index() }}>
              {link.label}
            </a>
          )}
        </For>
      </nav>
    </div>
  );
}

export default function NotFoundPage(props: { embedded?: boolean }) {
  onSettled(() => {
    document.title = 'Page not found - Solid Bits';
  });
  return (
    <Show when={props.embedded} fallback={<FullNotFound />}>
      <EmbeddedNotFound />
    </Show>
  );
}
