import { For, Show, createSignal } from 'solid-js';
import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import HugeiconsIcon, { type IconSvgElement } from '@/components/icons/HugeiconsIcon';
import DocsMenu from './DocsMenu';
import DocsMenuItem from './DocsMenuItem';

export default function ToolbarSelect(props: {
  value: string;
  options: string[];
  name?: string;
  label: string;
  icon: IconSvgElement;
  width?: string;
  onChange: (value: string) => void;
}) {
  let rootEl: HTMLDivElement | undefined;
  const [menuWidth, setMenuWidth] = createSignal<string | undefined>(undefined);

  return (
    <div ref={el => (rootEl = el)} class="docs-catalog-picker" style={{ width: props.width }}>
      <DocsMenu
        placement="bottom-start"
        gutter={8}
        minWidth={menuWidth()}
        contentClass="docs-catalog-menu"
        onOpenChange={open => {
          if (open && rootEl) setMenuWidth(`${rootEl.offsetWidth}px`);
        }}
        trigger={
          <button
            type="button"
            class="docs-catalog-trigger"
            name={props.name}
            aria-label={props.label}
            aria-haspopup="listbox"
            style={{ width: '100%' }}
          >
            <HugeiconsIcon icon={props.icon} size={15} strokeWidth={1.7} />
            <span data-part="value-text">{props.value}</span>
            <HugeiconsIcon icon={ArrowDown01Icon} size={13} strokeWidth={1.8} />
          </button>
        }
      >
        <For each={props.options}>
          {option => (
            <DocsMenuItem checked={option === props.value} onSelect={() => props.onChange(option)}>
              {option}
              <Show when={option === props.value}>
                <span data-part="item-indicator">
                  <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.8} />
                </span>
              </Show>
            </DocsMenuItem>
          )}
        </For>
      </DocsMenu>
    </div>
  );
}
