import { For, Show, createSignal, onCleanup } from 'solid-js';
import { ArrowDown01Icon, ChatGptIcon, ClaudeIcon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { AIMenuItem } from '@/components/common/AIMenuSections';
import DocsMenu from '@/components/common/DocsMenu';
import HugeiconsIcon from '@/components/icons/HugeiconsIcon';
import { addToast } from '@/hooks/useToast';
import { copyText, openInAI, sectionToMarkdown, type AiProvider } from './aiExport';

const RESET_MS = 2000;

const AI_ITEMS: { key: AiProvider; label: string; icon: typeof ChatGptIcon }[] = [
  { key: 'chatgpt', label: 'Open in ChatGPT', icon: ChatGptIcon },
  { key: 'claude', label: 'Open in Claude', icon: ClaudeIcon }
];

export default function CopyPageButton() {
  let rootEl: HTMLDivElement | undefined;
  const [copied, setCopied] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const getMarkdown = () => sectionToMarkdown(rootEl?.closest('.docs-section') ?? null);

  const handleCopy = async () => {
    const markdown = getMarkdown();
    if (!markdown) return;
    if (await copyText(markdown)) {
      setCopied(true);
      addToast({ severity: 'success', summary: 'Page copied as Markdown', life: 3000 });
      clearTimeout(timer);
      timer = setTimeout(() => setCopied(false), RESET_MS);
    } else {
      addToast({ severity: 'error', summary: 'Could not copy to clipboard', life: 3000 });
    }
  };

  const handleOpen = (provider: AiProvider) => {
    const markdown = getMarkdown();
    if (!markdown) return;
    openInAI(provider, `Read the Solid Bits documentation below, then help me apply it.\n\n${markdown}`);
  };

  onCleanup(() => clearTimeout(timer));

  return (
    <div ref={el => (rootEl = el)} class="docs-page-actions docs-track">
      <button
        type="button"
        class="docs-page-action docs-page-action-primary"
        aria-label="Copy this page as Markdown"
        onClick={handleCopy}
      >
        <span aria-hidden={copied() ? 'true' : undefined}>
          <HugeiconsIcon icon={Copy01Icon} size={15} strokeWidth={1.7} />
          <span>Copy as Markdown</span>
        </span>
        <Show when={copied()}>
          <span>
            <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={1.8} />
            <span>Copied</span>
          </span>
        </Show>
      </button>
      <DocsMenu
        placement="bottom-end"
        gutter={11}
        shift={-3}
        minWidth="192px"
        zIndex={1500}
        contentClass="docs-choice-menu"
        trigger={
          <button type="button" class="docs-page-action docs-page-action-more" aria-label="More AI actions">
            <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.8} />
          </button>
        }
      >
        <For each={AI_ITEMS}>{item => <AIMenuItem item={{ ...item, run: () => handleOpen(item.key) }} external />}</For>
      </DocsMenu>
    </div>
  );
}
