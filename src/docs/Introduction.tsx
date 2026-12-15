import { For, Show, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import {
  AiChat02Icon,
  ArrowRight02Icon,
  ArrowTurnBackwardIcon,
  ArrowUpRight01Icon,
  Copy01Icon,
  Image01Icon,
  McpServerIcon,
  Motion01Icon,
  MousePointerClickIcon,
  PuzzleIcon,
  Search01Icon,
  TextFontIcon,
  Tick02Icon
} from '@hugeicons/core-free-icons';
import HugeiconsIcon, { type IconSvgElement } from '@/components/icons/HugeiconsIcon';
import { GITHUB_URL, REGISTRY_BASE } from '@/constants/cli';
import { CATEGORIES, TOTAL_COMPONENTS } from '@/constants/Categories';
import { proLinkProps, toolsLinkProps } from '@/utils/pro';
import { TOOLS } from '@/components/landing/Tools/toolList';
import CommandList from './CommandList';
import CopyPageButton from './CopyPageButton';
import DocsButtonBar from './DocsButtonBar';

const SLIDERS = [
  { label: 'Delay', value: '40ms', fill: '34%' },
  { label: 'Duration', value: '0.6s', fill: '64%' },
  { label: 'Threshold', value: '0.1', fill: '22%' }
];

const QUICK_START_STEPS: { title: string; path: string; description: string; visual: () => JSX.Element }[] = [
  {
    title: 'Browse components',
    path: '/get-started/index',
    description: 'Find an effect by name or explore a category.',
    visual: () => (
      <>
        <span class="docs-qs-field">
          <HugeiconsIcon icon={Search01Icon} size={14} />
          split
          <span class="docs-qs-caret" />
        </span>
        <For each={['Split Text', 'Split Flap Text']}>
          {(name, index) => (
            <span class="docs-qs-result">
              <HugeiconsIcon icon={TextFontIcon} size={13} />
              {name}
              <Show when={index() === 0}>
                <HugeiconsIcon icon={ArrowTurnBackwardIcon} size={13} />
              </Show>
            </span>
          )}
        </For>
      </>
    )
  },
  {
    title: 'Try Split Text',
    path: '/text-animations/split-text',
    description: 'Adjust the timing and see each change live.',
    visual: () => (
      <For each={SLIDERS}>
        {slider => (
          <span class="docs-qs-slider" style={{ '--fill': slider.fill }}>
            {slider.label}
            <span>{slider.value}</span>
          </span>
        )}
      </For>
    )
  },
  {
    title: 'Installation guide',
    path: '/get-started/installation',
    description: 'Add it with one command or copy the source.',
    visual: () => (
      <span class="docs-qs-cli">
        <span class="docs-qs-terminal">Terminal</span>
        <span class="docs-qs-command">
          <span class="docs-qs-install">
            <span>$</span> npx shadcn@latest add
            <br />
            @solid-bits/SplitText
          </span>
          <span class="docs-qs-files">
            SplitText.tsx
            <span>SplitText.css</span>
          </span>
          <span class="docs-qs-success">
            <HugeiconsIcon icon={Tick02Icon} size={12} /> Installed
          </span>
        </span>
      </span>
    )
  }
];

const CATEGORY_DETAILS: Record<string, { icon: IconSvgElement; description: string }> = {
  'Text Animations': {
    icon: TextFontIcon,
    description: 'Split, scramble, blur and morph text, from headlines to scroll-driven reveals.'
  },
  Animations: {
    icon: Motion01Icon,
    description: 'Cursor effects, hover interactions and reveals that wrap around any element.'
  },
  Components: {
    icon: PuzzleIcon,
    description: 'Carousels, galleries, cards, menus and docks with the motion built in.'
  },
  Micro: {
    icon: MousePointerClickIcon,
    description: 'Small interactive pieces like toggles, sliders, buttons and loaders.'
  },
  Backgrounds: {
    icon: Image01Icon,
    description: 'Shader and canvas backgrounds for heroes and full pages, most with presets.'
  }
};

const LIBRARY = CATEGORIES.filter(category => CATEGORY_DETAILS[category.name]).map(category => ({
  name: category.name,
  path: `/c/${category.name.replace(/\s+/g, '-').toLowerCase()}`,
  count: category.subcategories.length,
  ...CATEGORY_DETAILS[category.name]
}));

const TOOL_BLURBS: Record<string, string> = {
  'background-studio':
    'Start from a preset, tune any animated background live, then export the code, a 4K image or a looping video.',
  'center-stage':
    'Put a screenshot or recording on lifelike devices with depth and shadows. Perfect for launch videos or demos.',
  'shape-magic':
    'Design a logo mark or style your own logo with 3D materials. Export SVG, PNG, favicons, video or React.',
  'texture-lab':
    'Run photos, videos or your camera through 160 styles and 75+ effects, then export images, videos or GIFs.',
  'sound-lab':
    'Tune polished interface and video sounds live, then install one with a single command or download WAV, MP3 or OGG.'
};

const PRINCIPLES = [
  {
    title: 'You own the code',
    text: 'Components land in your project as source files, not an import, so you can change anything.'
  },
  {
    title: 'Props first',
    text: 'The details you would want to adjust are exposed as props, so most tweaks need no code edits.'
  },
  {
    title: 'Nothing to depend on',
    text: 'Solid Bits is not an npm package. Install only what you use; each component lists its own dependencies.'
  },
  {
    title: 'One clean stack',
    text: 'SolidJS 2 components written in TypeScript, ready for any Solid or SolidStart app.'
  }
];

const PRO_LINK = proLinkProps('/', 'docs-introduction');

export default function Introduction() {
  onSettled(() => {
    window.scrollTo(0, 0);
  });

  return (
    <section class="docs-section docs-intro">
      <div class="docs-page-header">
        <h1 class="docs-title">Introduction</h1>
        <CopyPageButton />
      </div>

      <p class="docs-lead">
        Solid Bits is a free, open source library of {TOTAL_COMPONENTS} animated SolidJS components and backgrounds.
        Customize them in the browser, then add the source to your project.
      </p>

      <div class="docs-quickstart">
        <For each={QUICK_START_STEPS}>
          {step => (
            <a class="docs-quickstart-step" href={step.path}>
              <div class="docs-quickstart-well" aria-hidden="true">
                <div class="docs-qs-preview">{step.visual()}</div>
              </div>
              <div class="docs-quickstart-text">
                <h2>
                  {step.title}
                  <HugeiconsIcon icon={ArrowRight02Icon} size={15} strokeWidth={1.8} />
                </h2>
                <p>{step.description}</p>
              </div>
            </a>
          )}
        </For>
      </div>

      <h2 class="docs-section-title">What's inside</h2>

      <p class="docs-paragraph">
        Browse all {TOTAL_COMPONENTS} components across {LIBRARY.length} categories.
      </p>

      <div class="docs-intro-cats">
        <For each={LIBRARY}>
          {category => (
            <a href={category.path} class="docs-intro-cat">
              <span class="docs-intro-cat-icon" aria-hidden="true">
                <HugeiconsIcon icon={category.icon} size={22} strokeWidth={1.6} />
              </span>
              <div class="docs-intro-cat-text">
                <h3>
                  {category.name} <span class="docs-intro-count">{category.count}</span>
                </h3>
                <p>{category.description}</p>
              </div>
              <HugeiconsIcon class="docs-intro-arrow" icon={ArrowUpRight01Icon} size={16} strokeWidth={1.8} />
            </a>
          )}
        </For>
      </div>

      <h2 class="docs-section-title">One file per component</h2>

      <p class="docs-paragraph">
        Each component is a single SolidJS file written in TypeScript, with its styles alongside it. There is one
        version to reach for, and it drops straight into any SolidJS 2 or SolidStart project.
      </p>

      <div class="docs-intro-setup">
        <CommandList
          items={[
            {
              key: 'shadcn',
              label: 'Install Split Text with shadcn',
              command: 'npx shadcn@latest add',
              target: `${REGISTRY_BASE}/SplitText.json`
            }
          ]}
        />
      </div>

      <p class="docs-intro-after">
        The{' '}
        <a class="docs-inline-link" href="/get-started/installation">
          installation guide
        </a>{' '}
        also covers jsrepo and copying the source files.
      </p>

      <h2 class="docs-section-title">Working with AI</h2>

      <ul class="docs-intro-ai">
        <li>
          <HugeiconsIcon icon={AiChat02Icon} size={19} />
          <div>
            <strong>Copy for AI</strong>{' '}
            <p>Copy code or an install command, or open a prompt in ChatGPT, Claude or v0.</p>
          </div>
        </li>
        <li>
          <HugeiconsIcon icon={Copy01Icon} size={19} />
          <div>
            <strong>Copy as Markdown</strong> <p>Copy any docs page, including its code examples, into a chat.</p>
          </div>
        </li>
        <li>
          <HugeiconsIcon icon={McpServerIcon} size={19} />
          <div>
            <a href="/get-started/mcp">
              Set up MCP <HugeiconsIcon icon={ArrowRight02Icon} size={15} />
            </a>{' '}
            <p>Let your agent find and install components through the shadcn MCP server.</p>
          </div>
        </li>
      </ul>

      <h2 class="docs-section-title">Free tools</h2>

      <p class="docs-paragraph">Five browser tools, free to use.</p>

      <div class="docs-intro-cats">
        <For each={TOOLS}>
          {tool => (
            <a {...toolsLinkProps(tool.path, 'docs-introduction')} class="docs-intro-cat">
              <span class="docs-intro-cat-icon" aria-hidden="true">
                <HugeiconsIcon icon={tool.hugeicon} size={22} strokeWidth={1.6} />
              </span>
              <div class="docs-intro-cat-text">
                <h3>{tool.label}</h3>
                <p>{TOOL_BLURBS[tool.id]}</p>
              </div>
              <HugeiconsIcon class="docs-intro-arrow" icon={ArrowUpRight01Icon} size={16} strokeWidth={1.8} />
            </a>
          )}
        </For>
      </div>

      <h2 class="docs-section-title">Principles</h2>

      <p class="docs-paragraph">
        Solid Bits exists to make expressive interfaces easy to build, and free. Four ideas shape every component:
      </p>

      <div class="docs-intro-principles">
        <For each={PRINCIPLES}>
          {principle => (
            <div class="docs-intro-principle">
              <h3>{principle.title}</h3>
              <p>{principle.text}</p>
            </div>
          )}
        </For>
      </div>

      <h2 class="docs-section-title">Use motion with care</h2>

      <ul class="docs-list docs-intro-list">
        <li class="docs-list-item">
          <strong>Two or three per page.</strong> Effects compete for attention and for the GPU, so save them for the
          moments that matter.
        </li>
        <li class="docs-list-item">
          <strong>Plan for mobile.</strong> Swap heavy effects for lighter versions or static images on small screens.
        </li>
        <li class="docs-list-item">
          <strong>Test on real devices.</strong> Your machine is likely faster than your users', so check low-end phones
          and laptops before you ship.
        </li>
      </ul>

      <h2 class="docs-section-title">License</h2>

      <p class="docs-paragraph">
        Solid Bits is free for personal and commercial work under the MIT + Commons Clause license. Use the components
        in any app, website or product, client work included. What you can't do is sell, sublicense or redistribute the
        components themselves, on their own, in a bundle or as a port.{' '}
        <a
          class="docs-inline-link"
          href={`${GITHUB_URL}/blob/main/LICENSE.md`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read the license
        </a>
      </p>

      <h2 class="docs-section-title">Keep exploring</h2>

      <ul class="docs-list docs-intro-list">
        <li class="docs-list-item">
          <strong>What's new.</strong> The{' '}
          <a class="docs-inline-link" href="/get-started/changelog">
            changelog
          </a>{' '}
          lists every new component and update by month.
        </li>
        <li class="docs-list-item">
          <strong>React, Vue and Svelte.</strong> Official versions live at{' '}
          <a class="docs-inline-link" href="https://reactbits.dev/" target="_blank" rel="noopener noreferrer">
            React Bits
          </a>
          ,{' '}
          <a class="docs-inline-link" href="https://vue-bits.dev/" target="_blank" rel="noopener noreferrer">
            Vue Bits
          </a>{' '}
          and{' '}
          <a class="docs-inline-link" href="https://sveltebits.xyz/" target="_blank" rel="noopener noreferrer">
            Svelte Bits
          </a>
          .
        </li>
        <li class="docs-list-item">
          <strong>Building with React too?</strong>{' '}
          <a class="docs-inline-link" {...PRO_LINK}>
            React Bits Pro
          </a>{' '}
          adds animated components, marketing blocks, App UI, Next.js and Astro templates, and the Agent Kit. You can
          browse and install components from your editor through the Pro MCP server.
        </li>
      </ul>

      <DocsButtonBar next={{ label: 'Installation', route: '/get-started/installation' }} />
    </section>
  );
}
