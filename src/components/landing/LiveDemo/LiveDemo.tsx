import { For, Show, createEffect, createSignal } from 'solid-js';
import { TOTAL_COMPONENTS } from '@/constants/Categories';
import { componentMetadata } from '@/constants/Information';
import { usePreviewMediaAllowed } from '@/hooks/usePreviewMediaAllowed';
import { isLight } from '@/hooks/useTheme';
import { useInView } from '../hooks/useInView';
import { useNearOnce } from '../hooks/useNearOnce';
import { ArrowRightIcon, ArrowUpRightIcon } from '../icons';
import './LiveDemo.css';

const EXCLUDED_PREVIEWS = new Set(['GlowCursor', 'DriftWall']);
const NEWEST = Object.values(componentMetadata)
  .filter(
    item =>
      item.category !== 'Micro' && !item.hidden && item.videoUrl && item.added && !EXCLUDED_PREVIEWS.has(item.name)
  )
  .sort((a, b) => b.added!.localeCompare(a.added!) || a.name.localeCompare(b.name));

const UNBRANDED: Record<string, string> = {
  TechText: 'TextAnimations/WarpText',
  ElectricLogo: 'Animations/Strands'
};

const ROWS = [
  { speed: -0.039, start: 0.41, ranks: [17, 12, 4, 2, 10, 13, 11] },
  { speed: 0.048, start: -0.1, ranks: [16, 6, 0, 14, 15, 5, 7] },
  { speed: -0.038, start: -0.38, ranks: [20, 18, 8, 1, 3, 19, 9] },
  { speed: 0.044, start: 0.24, ranks: [26, 21, 22, 25, 23, 24, 27] }
];

const CLIPS = ROWS.flatMap(({ ranks, speed, start }, row) =>
  ranks.map((rank, index) => {
    const entry = NEWEST[rank];
    const { name, docsUrl, videoUrl } = componentMetadata[UNBRANDED[entry.name]] ?? entry;
    const offset = index - Math.floor(ranks.length / 2) + start;
    const direction = Math.sign(speed);
    return {
      row,
      style: {
        '--row': String(row - (ROWS.length - 1) / 2),
        '--steps': String(ranks.length * direction),
        'animation-duration': `${ranks.length / Math.abs(speed)}s`,
        'animation-delay': `${-(ranks.length / 2 + offset * direction) / Math.abs(speed)}s`
      },
      label: name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2'),
      path: new URL(docsUrl).pathname,
      source: videoUrl.replace(/\.webm$/, '')
    };
  })
);

function ClipPreview(props: { asset: string }) {
  let host: HTMLDivElement | undefined;

  createEffect(
    () => props.asset,
    asset => {
      if (!host) return;
      const video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.tabIndex = -1;
      for (const format of ['mp4', 'webm']) {
        const source = document.createElement('source');
        source.type = `video/${format}`;
        source.src = `${asset}.${format}`;
        video.append(source);
      }

      const canvas = document.createElement('canvas');
      const context = 'requestVideoFrameCallback' in video ? canvas.getContext('2d', { alpha: false }) : null;
      const output = context ? canvas : video;
      host.append(output);
      let frame: number | undefined;
      if (context) {
        const draw = () => {
          if (!canvas.hasAttribute('data-ready')) {
            canvas.width = Math.min(video.videoWidth, Math.ceil(canvas.clientWidth * window.devicePixelRatio));
            canvas.height = Math.round((canvas.width * video.videoHeight) / video.videoWidth);
            canvas.dataset.ready = '';
          }
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          frame = video.requestVideoFrameCallback(draw);
        };
        frame = video.requestVideoFrameCallback(draw);
      } else {
        video.onplaying = () => (video.dataset.ready = '');
      }
      video.play().catch(() => undefined);

      return () => {
        if (frame !== undefined) video.cancelVideoFrameCallback(frame);
        video.pause();
        video.replaceChildren();
        video.load();
        output.remove();
      };
    }
  );

  return <div ref={el => (host = el)} aria-hidden="true" />;
}

function Panorama(props: { light: boolean; near: boolean }) {
  const [panelRef, visible] = useInView('0px');
  let panel: HTMLDivElement | undefined;
  const [playing, setPlaying] = createSignal<number[]>([]);
  const allowVideo = usePreviewMediaAllowed({ requirePointer: false });

  createEffect(
    () => props.near,
    near => {
      if (!near || !panel || typeof IntersectionObserver === 'undefined') return;
      const wall = panel;
      const tiles = Array.from(wall.children) as HTMLElement[];
      const focus = new IntersectionObserver(
        entries => {
          for (const { target, intersectionRatio } of entries) {
            (target as HTMLElement).tabIndex = intersectionRatio >= 0.5 ? 0 : -1;
          }
        },
        { root: wall, threshold: 0.5 }
      );
      tiles.forEach(tile => focus.observe(tile));
      return () => focus.disconnect();
    }
  );

  createEffect(
    () => ({ near: props.near, allow: allowVideo() }),
    ({ near, allow }) => {
      if (!near || !allow || !panel || typeof IntersectionObserver === 'undefined') return;
      const lite = document.documentElement.hasAttribute('data-lite') || window.matchMedia('(pointer: coarse)').matches;
      const tiles = Array.from(panel.children);
      const centered = new Map<number, number>();
      const previews = new IntersectionObserver(
        entries => {
          for (const { target, isIntersecting } of entries) {
            const index = tiles.indexOf(target);
            const { row } = CLIPS[index];
            if (isIntersecting) centered.set(row, index);
            else if (centered.get(row) === index) centered.delete(row);
          }
          setPlaying(Array.from(centered.values()));
        },
        { rootMargin: '0px -48.5%' }
      );
      CLIPS.forEach(({ row }, index) => {
        if (row === 1 || (row === 2 && !lite)) previews.observe(tiles[index]);
      });
      return () => previews.disconnect();
    }
  );

  return (
    <div
      class="ln-demo-panorama"
      ref={el => {
        panel = el;
        panelRef(el);
      }}
      data-running={visible() ? '' : undefined}
    >
      <Show when={props.near}>
        <For each={CLIPS}>
          {(clip, i) => {
            const asset = () => (props.light ? `${clip.source}-light` : clip.source);
            return (
              <a class="ln-demo-tile" style={clip.style} href={clip.path} aria-label={clip.label} draggable="false">
                <img src={`${asset()}.webp`} loading="lazy" decoding="async" alt="" draggable="false" />
                <Show when={visible() && allowVideo() && playing().includes(i())}>
                  <ClipPreview asset={asset()} />
                </Show>
                <span>
                  {clip.label} <ArrowUpRightIcon size={14} />
                </span>
              </a>
            );
          }}
        </For>
      </Show>
    </div>
  );
}

export default function LiveDemo() {
  const [sectionRef, near] = useNearOnce('480px 0px');

  return (
    <section class="ln-demo-section" ref={sectionRef} aria-labelledby="ln-demo-title">
      <header class="ln-section-heading ln-demo-heading">
        <h2 class="ln-demo-title" id="ln-demo-title">
          See them in action
        </h2>
        <a href="/get-started/index">
          Browse all {TOTAL_COMPONENTS} components <ArrowRightIcon size={15} />
        </a>
      </header>
      <Panorama near={near()} light={isLight()} />
    </section>
  );
}
