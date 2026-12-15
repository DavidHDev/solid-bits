import { For, Show } from 'solid-js';
import { ArrowUpRight01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import HugeiconsIcon, { type IconSvgElement } from '@/components/icons/HugeiconsIcon';
import { VercelIcon } from '@/components/icons/Icons';
import type { AIMenuItem as AIMenuEntry } from '@/hooks/useAIExportActions';
import DocsMenuGroup from './DocsMenuGroup';
import DocsMenuItem from './DocsMenuItem';

const MenuIcon = (props: { icon: AIMenuEntry['icon']; size: number }) => (
  <Show when={props.icon !== 'vercel'} fallback={<VercelIcon size={props.size - 2} />}>
    <HugeiconsIcon icon={props.icon as IconSvgElement} size={props.size} strokeWidth={1.6} />
  </Show>
);

export function AIMenuItem(props: { item: AIMenuEntry; done?: string | null; external?: boolean }) {
  return (
    <DocsMenuItem onSelect={() => props.item.run()}>
      <Show
        when={props.done === props.item.key}
        fallback={
          <span class="docs-menu-icon">
            <MenuIcon icon={props.item.icon} size={props.external ? 15 : 16} />
          </span>
        }
      >
        <span class="docs-menu-icon docs-tool-done">
          <HugeiconsIcon icon={Tick02Icon as IconSvgElement} size={16} strokeWidth={1.6} />
        </span>
      </Show>
      {props.done === props.item.key ? 'Copied' : props.item.label}
      <Show when={props.external}>
        <span class="docs-menu-trail">
          <HugeiconsIcon icon={ArrowUpRight01Icon as IconSvgElement} size={14} strokeWidth={1.8} />
        </span>
      </Show>
    </DocsMenuItem>
  );
}

export default function AIMenuSections(props: {
  copyItems: AIMenuEntry[];
  openItems: AIMenuEntry[];
  done: string | null;
}) {
  return (
    <>
      <DocsMenuGroup label="Copy">
        <For each={props.copyItems}>{item => <AIMenuItem item={item} done={props.done} />}</For>
      </DocsMenuGroup>
      <DocsMenuGroup label="Open in">
        <For each={props.openItems}>{item => <AIMenuItem item={item} done={props.done} external />}</For>
      </DocsMenuGroup>
    </>
  );
}
