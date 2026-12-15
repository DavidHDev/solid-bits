import { For, Show, createSignal, createUniqueId } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { markWhite } from '@/assets/logos';
import jsrepoIcon from '@/assets/icons/jsrepo-outline.svg';
import shadcnIcon from '@/assets/icons/shadcn-outline.svg';
import HugeiconsIcon from '@/components/icons/HugeiconsIcon';
import { TOTAL_COMPONENTS } from '@/constants/Categories';
import { GITHUB_URL, SITE_ORIGIN, registryUrl } from '@/constants/cli';
import { componentMetadata } from '@/constants/Information';
import { formatStars, useStars } from '@/hooks/useStars';
import { toolsLinkProps } from '@/utils/pro';
import AgentIcon from '../Agents/AgentIcon';
import CopyAction from '../CopyAction';
import { useNearOnce } from '../hooks/useNearOnce';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BoxesIcon,
  LayersIcon,
  MousePointerClickIcon,
  SparklesIcon,
  StarIcon,
  TypeIcon,
  type LucideProps
} from '../icons';
import { TOOLS } from '../Tools/toolList';
import './Features.css';

const PLACEMENT = 'landing-features';
const TOOLS_LINK = toolsLinkProps('/tools', PLACEMENT);

const COVERS = [
  'Backgrounds/HoloMosaic',
  'Backgrounds/LineWaves',
  'Animations/DitherVeil',
  'Backgrounds/LiquidChrome',
  'Components/MorphSlider'
];

const poster = (key: string) => componentMetadata[key].videoUrl.replace('.webm', '.webp');
const pathOf = (url: string) => new URL(url).pathname;

function Collection() {
  const [ref, near] = useNearOnce('160px 0px');
  return (
    <div ref={ref} class="ln-feat-covers">
      <For each={COVERS}>
        {(key, index) => {
          const { name, docsUrl } = componentMetadata[key];
          return (
            <a
              href={pathOf(docsUrl)}
              style={{ '--n': String(index() - 2), '--d': String(Math.abs(index() - 2)) }}
              aria-label={name.replace(/([a-z])([A-Z])/g, '$1 $2')}
            >
              <span>
                <Show when={near()}>
                  <img src={poster(key)} alt="" decoding="async" />
                </Show>
              </span>
            </a>
          );
        }}
      </For>
    </div>
  );
}

function Editors() {
  const [ref, near] = useNearOnce('320px 0px');
  const [active, setActive] = createSignal(0);
  return (
    <div ref={ref} class="ln-feat-tools">
      <Show when={near()}>
        <img src="/assets/videos/beams.webp" alt="" decoding="async" />
      </Show>
      <div class="ln-feat-dock" style={{ '--active': String(active()) }}>
        <For each={TOOLS}>
          {(tool, index) => (
            <a
              {...toolsLinkProps(tool.path, PLACEMENT)}
              aria-label={tool.label}
              onPointerEnter={() => setActive(index())}
              onFocus={() => setActive(index())}
            >
              <HugeiconsIcon icon={tool.hugeicon} size={20} strokeWidth={1.7} />
            </a>
          )}
        </For>
        <div class="ln-feat-labels" aria-hidden="true">
          <For each={TOOLS}>
            {(tool, index) => (
              <span
                data-active={index() === active() ? 'true' : 'false'}
                style={{ '--offset': String(Math.sign(index() - active())) }}
              >
                {tool.label} <ArrowUpRightIcon size={13} />
              </span>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}

const COLLECTIONS: [string, string, (props: LucideProps) => JSX.Element, string[]][] = [
  ['Text Animations', 'text-animations', TypeIcon, ['WarpText', 'EchoText', 'DepthText']],
  ['Animations', 'animations', SparklesIcon, ['DitherVeil', 'CrystalizedBall', 'Strands']],
  ['Backgrounds', 'backgrounds', LayersIcon, ['HoloMosaic', 'GradientWaves', 'LineWaves']],
  ['Components', 'components', BoxesIcon, ['FlexCarousel', 'CircularCarousel', 'MorphSlider']],
  ['Micro', 'micro', MousePointerClickIcon, ['PulseHeart', 'SquishSwitch', 'TearTicket']]
];

function Discover() {
  const [ref, near] = useNearOnce('320px 0px');
  return (
    <nav ref={ref} class="ln-feat-collections" aria-label="Component categories">
      <For each={COLLECTIONS}>
        {([name, slug, Icon, samples]) => (
          <a href={'/c/' + slug}>
            <Icon size={16} strokeWidth={1.6} />
            {name}
            <span>
              <Show when={near()}>
                <For each={samples}>
                  {sample => <img src={poster(name.replace(' ', '') + '/' + sample)} alt="" decoding="async" />}
                </For>
              </Show>
            </span>
          </a>
        )}
      </For>
    </nav>
  );
}

const CLIS: [string, string, string][] = [
  ['jsrepo', 'jsrepo', jsrepoIcon],
  ['shadcn', 'shadcn', shadcnIcon]
];

function StackChoice(props: {
  label: string;
  options: [string, string, string][];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={props.label} class="ln-feat-choice">
      <For each={props.options}>
        {([id, name, icon]) => (
          <button type="button" aria-pressed={id === props.value ? 'true' : 'false'} onClick={() => props.onChange(id)}>
            <i data-icon={id} style={{ '--icon': `url("${icon}")` }} aria-hidden="true" />
            {name}
          </button>
        )}
      </For>
    </div>
  );
}

function Stack() {
  const [cli, setCli] = createSignal('jsrepo');
  const command = () =>
    cli() === 'jsrepo' ? `npx jsrepo add ${SITE_ORIGIN}/r/Aurora` : `npx shadcn@latest add ${registryUrl('aurora')}`;
  return (
    <div class="ln-feat-stack">
      <StackChoice label="CLI" options={CLIS} value={cli()} onChange={setCli} />
      <CopyAction label={'Copy install command for Aurora with ' + cli()} text={command()} class="ln-feat-install">
        <code>
          <b>{cli()}</b> add Aurora
        </code>
      </CopyAction>
    </div>
  );
}

const WIRES = [
  ['Claude Code', 'M0 41H17C50 41 45 4 78 4H100'],
  ['Cursor', 'M0 54H100'],
  ['Codex', 'M0 67H17C50 67 45 104 78 104H100']
];

function Connections() {
  const id = createUniqueId();
  return (
    <div class="ln-feat-connect" aria-hidden="true">
      <div class="ln-feat-node">
        <img src={markWhite} alt="" width="42" height="42" />
      </div>
      <svg class="ln-feat-cables" viewBox="0 0 100 108" preserveAspectRatio="none" fill="none">
        <For each={WIRES}>
          {([name, path], index) => (
            <g data-agent={name}>
              <linearGradient id={id + index()} gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0">
                <stop stop-color="var(--feat-track)" />
                <stop offset="0.7" stop-color="currentColor" />
              </linearGradient>
              <path vector-effect="non-scaling-stroke" d={path} stroke="var(--feat-track)" />
              <path
                class="ln-feat-signal"
                pathLength="1"
                d={path}
                stroke={'url(#' + id + index() + ')'}
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </g>
          )}
        </For>
      </svg>
      <div class="ln-feat-clients">
        <For each={WIRES}>
          {([name]) => (
            <div class="ln-feat-client" data-agent={name}>
              <AgentIcon name={name} />
              <span>{name}</span>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}

function Community() {
  const stars = useStars();
  return (
    <div class="ln-feat-sky" aria-hidden="true">
      <div class="ln-feat-starfield" />
      <span>
        <StarIcon size={15} strokeWidth={1.6} /> GitHub Stars
      </span>
      <strong>{stars() ? formatStars(stars()) : '—'}</strong>
      <div class="ln-feat-horizon" />
    </div>
  );
}

type Feature = {
  title: string;
  body: string;
  size: number;
  visual: () => JSX.Element;
  to?: string;
  link?: { href: string; target?: string; rel?: string };
};

const FEATURES: Feature[] = [
  {
    title: TOTAL_COMPONENTS + ' components',
    body: 'Explore text animations, galleries, menus and interactive backgrounds.',
    size: 5,
    visual: Collection,
    to: '/get-started/index'
  },
  {
    title: 'Visual editors',
    body: 'Make graphics, mockups and sounds in your browser with React Bits.',
    size: 3,
    visual: Editors,
    link: TOOLS_LINK
  },
  {
    title: 'Organized by category',
    body: 'Browse by category or search by name, effect or interaction.',
    size: 4,
    visual: Discover,
    to: '/get-started/index'
  },
  {
    title: 'Solid 2.0 + TypeScript',
    body: 'Typed Solid components styled with plain CSS. Install them with jsrepo or shadcn.',
    size: 4,
    visual: Stack,
    to: '/get-started/installation'
  },
  {
    title: 'Use your coding agent',
    body: 'Connect your editor to the registry or copy a prompt with your exact settings.',
    size: 5,
    visual: Connections,
    to: '/get-started/mcp'
  },
  {
    title: 'Open source',
    body: 'Read the source, report a bug or contribute on GitHub.',
    size: 3,
    visual: Community,
    link: { href: GITHUB_URL, target: '_blank', rel: 'noopener noreferrer' }
  }
];

export default function Features() {
  return (
    <section class="ln-features-section" aria-labelledby="features-title">
      <div class="ln-features-inner">
        <header class="ln-section-heading">
          <h2 class="ln-features-title" id="features-title">
            What's inside
          </h2>
          <p>Every component comes with an interactive preview, editable source and installation instructions.</p>
        </header>
        <div class="ln-features-grid">
          <For each={FEATURES}>
            {feature => (
              <article class="ln-features-card" style={{ '--cols': String(feature.size) }}>
                <div class="ln-features-art">{feature.visual()}</div>
                <div class="ln-features-caption">
                  <h3>
                    <Show
                      when={feature.link}
                      fallback={
                        <a href={feature.to}>
                          {feature.title}
                          <ArrowRightIcon size={16} />
                        </a>
                      }
                    >
                      {link => (
                        <a {...link()}>
                          {feature.title}
                          <ArrowUpRightIcon size={17} />
                        </a>
                      )}
                    </Show>
                  </h3>
                  <p>{feature.body}</p>
                </div>
              </article>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
