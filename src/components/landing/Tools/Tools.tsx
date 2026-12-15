import { For, Show, createSignal } from 'solid-js';
import { Dynamic } from '@solidjs/web';
import { isLight } from '@/hooks/useTheme';
import { prefersReducedMotion } from '@/utils/motionPreference';
import { toolsLinkProps } from '@/utils/pro';
import { useInView } from '../hooks/useInView';
import { ArrowUpRightIcon } from '../icons';
import { TOOLS } from './toolList';
import './Tools.css';

const PLACEMENT = 'landing-tools';

const BLURBS: Record<string, string> = {
  'background-studio': 'Tune a background and export the code, a 4K image or a looping video.',
  'center-stage': 'Turn a screenshot or recording into a product shot with device mockups.',
  'shape-magic': 'Draw a mark or import your SVG, then try it in chrome, glass or neon.',
  'texture-lab': 'Layer grain, halftone and ASCII effects on a photo, video or camera feed.',
  'sound-lab': 'Tune a sound and download it or install it in your app with one command.'
};

function ToolGallery() {
  const [ref, visible] = useInView('0px');
  const [active, setActive] = createSignal(0);
  const [hovered, setHovered] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const theme = () => (isLight() ? 'light' : 'dark');
  const playing = () => visible() && !hovered() && !focused() && !prefersReducedMotion();

  return (
    <div class="ln-tools-gallery" ref={ref}>
      <div class="ln-tools-layout">
        <div class="ln-tools-list" onPointerLeave={() => setHovered(false)} onFocusOut={() => setFocused(false)}>
          <For each={TOOLS}>
            {(tool, i) => (
              <a
                {...toolsLinkProps(tool.path, PLACEMENT)}
                class="ln-tools-card"
                data-active={active() === i() ? '' : undefined}
                onPointerEnter={event => {
                  if (event.pointerType === 'mouse') {
                    setHovered(true);
                    setActive(i());
                  }
                }}
                onFocus={() => {
                  setFocused(true);
                  setActive(i());
                }}
              >
                <Dynamic component={tool.icon} size={20} strokeWidth={1.65} />
                <div>
                  <h3>{tool.label}</h3>
                  <p class="ln-tools-desc">{BLURBS[tool.id]}</p>
                  <p class="ln-tools-tag">{tool.tagline}</p>
                </div>
                <ArrowUpRightIcon size={16} strokeWidth={1.7} />
                <Show when={active() === i() && !prefersReducedMotion()}>
                  <span
                    class="ln-tools-progress"
                    aria-hidden="true"
                    style={{ 'animation-play-state': playing() ? 'running' : 'paused' }}
                    onAnimationEnd={() => setActive((i() + 1) % TOOLS.length)}
                  />
                </Show>
              </a>
            )}
          </For>
        </div>
        <div class="ln-tools-frame" aria-hidden="true">
          <div class="ln-tools-shots">
            <For each={TOOLS}>
              {(tool, i) => (
                <img
                  class={i() === active() ? 'is-active' : ''}
                  src={'/assets/tools/' + tool.id + '-' + theme() + '.webp'}
                  alt=""
                  width="1680"
                  height="1040"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              )}
            </For>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Tools() {
  return (
    <section class="ln-tools-section">
      <div class="ln-tools-inner">
        <header class="ln-section-heading">
          <h2 class="ln-tools-title">Free creative tools</h2>
          <a {...toolsLinkProps('/tools', PLACEMENT)}>
            Explore all {TOOLS.length} tools on React Bits <ArrowUpRightIcon size={16} />
          </a>
        </header>
        <ToolGallery />
      </div>
    </section>
  );
}
