import { For, Show, createMemo, createSignal } from 'solid-js';
import Keyed from '@/components/common/Keyed';
import { SITE_ORIGIN, registryUrl } from '@/constants/cli';
import { PRESETS } from '@/demo/Backgrounds/presets/Grainient';
import { prefersReducedMotion } from '@/utils/motionPreference';
import AgentIcon from '../Agents/AgentIcon';
import CopyAction from '../CopyAction';
import Deferred, { contentLoader } from '../Deferred';
import { useNearOnce } from '../hooks/useNearOnce';
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CodeXmlIcon, EyeIcon, TerminalIcon } from '../icons';
import './HowItWorks.css';

type Settings = { colors: string[]; angle: number; flow: number; bands: number; silk: number; softness: number };

const MODULES = import.meta.glob('/src/content/Backgrounds/Grainient/Grainient.tsx');
const GRAINIENT = contentLoader(MODULES, '/src/content/Backgrounds/Grainient/Grainient.tsx');
const METHODS = ['Terminal', 'Claude Code', 'Cursor', 'Codex'];
const PALETTES = ['Ember', 'Lagoon', 'Dusk', 'Satin'];
const COMMAND = `npx jsrepo add ${SITE_ORIGIN}/r/Grainient`;

const settingsFor = (palette: string) => PRESETS[palette.toLowerCase()] as unknown as Settings;

function InstallPanel(props: { palette: string; usage: string }) {
  const [method, setMethod] = createSignal('Terminal');
  const cli = () => method() === 'Terminal';
  const request = () =>
    'Add the Solid Bits Grainient background to my hero section using the ' + props.palette + ' palette.';
  const prompt = () =>
    [
      request(),
      'Install it with ' + COMMAND + '.',
      'Registry source and dependencies: ' + registryUrl('grainient'),
      'Apply these settings behind the existing hero content and keep the text readable.',
      props.usage
    ].join('\n\n');
  return (
    <div class="ln-how-window" id="agents">
      <div class="ln-how-methods" role="group" aria-label="Installation method">
        <For each={METHODS}>
          {name => (
            <button
              type="button"
              data-agent={name}
              aria-pressed={name === method() ? 'true' : 'false'}
              onClick={() => setMethod(name)}
            >
              <Show when={name === 'Terminal'} fallback={<AgentIcon name={name} />}>
                <TerminalIcon size={17} />
              </Show>
              <span>{name}</span>
            </button>
          )}
        </For>
      </div>
      <div class="ln-how-term">
        <div class="ln-how-input">
          <span aria-hidden="true">{cli() ? '$' : '›'}</span>
          <code>{cli() ? COMMAND : request()}</code>
          <Keyed token={cli() ? 'cli' : prompt()}>
            {() => (
              <CopyAction
                label={cli() ? 'Copy install command' : 'Copy prompt for ' + method()}
                text={cli() ? COMMAND : prompt()}
                class="ln-how-copy"
                size={15}
              />
            )}
          </Keyed>
        </div>
        <Keyed token={method()}>
          {() => (
            <div class="ln-how-output" aria-label="Example output">
              <span>
                <CheckIcon size={14} />
                {cli() ? 'Checked registry' : 'Installed Grainient.tsx'}
              </span>
              <span>
                <CheckIcon size={14} />
                {cli() ? 'Created components/Grainient.tsx' : 'Applied the ' + props.palette + ' palette'}
              </span>
            </div>
          )}
        </Keyed>
      </div>
    </div>
  );
}

function GrainientPreview(props: { settings: Settings }) {
  const [ref, near] = useNearOnce('240px 0px');
  const lite = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-lite');
  return (
    <div
      class="ln-how-preview"
      ref={ref}
      role="img"
      aria-label="Grainient background preview"
      style={{ background: 'linear-gradient(45deg,' + props.settings.colors.join(',') + ')' }}
    >
      <Show when={near() && !prefersReducedMotion()}>
        <Deferred load={GRAINIENT}>
          {Grainient => (
            <Grainient
              {...props.settings}
              intro={false}
              dpr={lite ? 0.8 : Math.min(window.devicePixelRatio || 1, 1.15)}
            />
          )}
        </Deferred>
      </Show>
    </div>
  );
}

export default function HowItWorks() {
  const [palette, setPalette] = createSignal(PALETTES[0]);
  const [showCode, setShowCode] = createSignal(false);
  const settings = createMemo(() => settingsFor(palette()));
  const usage = createMemo(() => {
    const value = settings();
    return [
      "import Grainient from './Grainient';",
      '',
      '<Grainient',
      "  colors={['" + value.colors.join("', '") + "']}",
      '  angle={' + value.angle + '}',
      '  flow={' + value.flow + '}',
      '  bands={' + value.bands + '}',
      '  silk={' + value.silk + '}',
      '  softness={' + value.softness + '}',
      '  intro={false}',
      '/>'
    ].join('\n');
  });

  return (
    <section class="ln-how-section" aria-labelledby="ln-how-title">
      <div class="ln-how-inner">
        <div class="ln-how-copy-block">
          <h2 class="ln-how-title" id="ln-how-title">
            One command. Your code.
          </h2>
          <p class="ln-how-sub">
            Install a component from your terminal or copy a prompt for your coding agent. The source goes straight into
            your project.
          </p>
          <div class="ln-how-links">
            <a href="/get-started/installation">
              Installation guide <ArrowRightIcon size={15} />
            </a>
            <a href="/get-started/mcp">
              Set up MCP <ArrowRightIcon size={15} />
            </a>
          </div>
          <InstallPanel palette={palette()} usage={usage()} />
        </div>
        <div class="ln-how-visual">
          <div class="ln-how-stage">
            <Show when={showCode()} fallback={<GrainientPreview settings={settings()} />}>
              <div class="ln-how-source">
                <CopyAction class="ln-how-copy" text={usage()} label="Copy usage code" size={16} />
                <pre>
                  <code>{usage()}</code>
                </pre>
              </div>
            </Show>
          </div>
          <div class="ln-how-controls">
            <a href="/backgrounds/grainient">
              Grainient <ArrowUpRightIcon size={15} />
            </a>
            <div class="ln-how-colors" role="group" aria-label="Grainient palette">
              <For each={PALETTES}>
                {name => (
                  <button
                    type="button"
                    aria-label={name}
                    aria-pressed={name === palette() ? 'true' : 'false'}
                    onClick={() => setPalette(name)}
                  >
                    <span style={{ background: 'linear-gradient(45deg,' + settingsFor(name).colors.join(',') + ')' }} />
                  </button>
                )}
              </For>
            </div>
            <button
              type="button"
              class="ln-how-mode"
              aria-label={showCode() ? 'Show preview' : 'Show code'}
              onClick={() => setShowCode(!showCode())}
            >
              <Show when={showCode()} fallback={<CodeXmlIcon size={16} />}>
                <EyeIcon size={16} />
              </Show>
              <span>{showCode() ? 'Preview' : 'Code'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
