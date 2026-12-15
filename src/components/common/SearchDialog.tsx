import { For, Show, createMemo, createSignal, onSettled } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowTurnBackwardIcon,
  ArrowUp01Icon,
  Cancel01Icon,
  DashboardSquare01Icon,
  Image01Icon,
  Motion01Icon,
  MousePointerClickIcon,
  PuzzleIcon,
  Search01Icon,
  TextFontIcon
} from '@hugeicons/core-free-icons';
import HugeiconsIcon, { type IconSvgElement } from '@/components/icons/HugeiconsIcon';
import { useSearch } from '@/hooks/useSearch';
import { CATEGORIES } from '@/constants/Categories';
import { componentMetadata } from '@/constants/Information';
import { getComponentMatchLabel, rankComponentSearch } from '@/utils/componentSearch';

const RECENTS_KEY = 'solidbits:search-recents';
const MAX_RECENTS = 5;

type Item = {
  name: string;
  href: string;
  icon: IconSvgElement;
  category?: string;
  description?: string;
  tags?: string[];
  context?: string;
  score?: number;
};

type Group = { title: string; items: Item[]; grid?: boolean };

const readRecents = (): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENTS_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(href => typeof href === 'string').slice(0, MAX_RECENTS) : [];
  } catch {
    return [];
  }
};

const saveRecents = (value: string[]) => {
  try {
    localStorage.setItem(RECENTS_KEY, JSON.stringify(value));
  } catch {
    return;
  }
};

const categoryIcons: Record<string, IconSvgElement> = {
  'Text Animations': TextFontIcon,
  Animations: Motion01Icon,
  Components: PuzzleIcon,
  Micro: MousePointerClickIcon,
  Backgrounds: Image01Icon
};

const slug = (value: string) => value.replace(/\s+/g, '-').toLowerCase();
const pathOf = (url: string) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

const categories = CATEGORIES.filter(category => category.name !== 'Get Started');
const shortcuts: Item[] = [
  { name: 'All components', href: '/get-started/index', icon: DashboardSquare01Icon },
  ...categories.map(({ name }) => ({ name, href: '/c/' + slug(name), icon: categoryIcons[name] }))
];

const metadataByPath = new Map(Object.values(componentMetadata).map(metadata => [pathOf(metadata.docsUrl), metadata]));

const components: Item[] = categories.flatMap(({ name: category, subcategories }) =>
  subcategories.map(name => {
    const href = '/' + slug(category) + '/' + slug(name);
    const metadata = metadataByPath.get(href);
    return {
      name,
      href,
      category,
      description: metadata?.description,
      tags: metadata?.tags,
      icon: categoryIcons[category]
    };
  })
);

function searchComponents(query: string): Item[] {
  const results: Item[] = [];
  for (const item of components) {
    const match = rankComponentSearch(item, query);
    if (match)
      results.push({ ...item, context: getComponentMatchLabel(item.category ?? '', match.type), score: match.score });
  }
  return results.sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.name.localeCompare(b.name)).slice(0, 8);
}

function getGroups(query: string, history: string[]): Group[] {
  if (!query) {
    const recents = history
      .map(href => components.find(item => item.href === href))
      .filter((item): item is Item => Boolean(item));
    return [
      { title: 'Recent', items: recents },
      { title: 'Jump to', items: shortcuts, grid: true }
    ];
  }
  return [{ title: 'Solid Bits', items: searchComponents(query) }];
}

const Glyph = (props: { icon: IconSvgElement; size?: number }) => (
  <HugeiconsIcon icon={props.icon} size={props.size ?? 17} strokeWidth={1.7} />
);

export default function SearchDialog() {
  const { isSearchOpen, closeSearch } = useSearch();
  return (
    <Show when={isSearchOpen()}>
      <SearchDialogContent onClose={closeSearch} />
    </Show>
  );
}

function SearchDialogContent(props: { onClose: () => void }) {
  const navigate = useNavigate();
  const [input, setInput] = createSignal('');
  const [selectedHref, setSelectedHref] = createSignal<string | null>(null);
  const history = readRecents();
  let dialogEl: HTMLDialogElement | undefined;
  let resultsEl: HTMLDivElement | undefined;
  let inputEl: HTMLInputElement | undefined;

  const query = () => input().trim();
  const groups = createMemo(() => getGroups(query(), history));
  const rows = createMemo(() => groups().flatMap(group => group.items));
  const selected = createMemo(() =>
    Math.max(
      0,
      rows().findIndex(item => item.href === selectedHref())
    )
  );
  const active = () => rows()[selected()];
  const highlight = createMemo(() => {
    const tokens = query().match(/[a-z0-9]+/gi);
    return tokens ? new RegExp('(' + tokens.join('|') + ')', 'gi') : null;
  });

  onSettled(() => {
    const dialog = dialogEl;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (dialog && !dialog.open) dialog.showModal();
    inputEl?.focus({ preventScroll: true });
    return () => {
      dialog?.close();
      document.body.style.overflow = previous;
    };
  });

  const resetSelection = () => {
    setSelectedHref(null);
    if (resultsEl) resultsEl.scrollTop = 0;
  };

  const clear = () => {
    setInput('');
    resetSelection();
    inputEl?.focus();
  };

  const select = (item: Item) => {
    if (!shortcuts.includes(item)) {
      saveRecents([item.href, ...history.filter(href => href !== item.href)].slice(0, MAX_RECENTS));
    }
    navigate(item.href);
    props.onClose();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const list = rows();
    if (event.isComposing || !list.length) return;
    if (event.key === 'Enter' && active()) {
      event.preventDefault();
      select(active());
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (selected() + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
      setSelectedHref(list[next].href);
      const results = resultsEl;
      if (!results) return;
      if (next === 0) results.scrollTop = 0;
      else results.querySelector('#search-result-' + next)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  };

  const highlighted = (name: string) => {
    const pattern = highlight();
    if (!pattern) return name;
    return name.split(pattern).map((part, index) => (index % 2 ? <mark>{part}</mark> : part));
  };

  return (
    <dialog
      ref={el => (dialogEl = el)}
      class="search-backdrop"
      aria-label="Search"
      onCancel={event => {
        event.preventDefault();
        props.onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) props.onClose();
      }}
    >
      <div class="search-dialog">
        <div class="search-input-row">
          <Glyph icon={Search01Icon} size={19} />
          <input
            ref={el => (inputEl = el)}
            class="search-input"
            role="combobox"
            aria-label="Search components"
            aria-controls="search-results"
            aria-activedescendant={active() ? 'search-result-' + selected() : undefined}
            aria-expanded={rows().length > 0 ? 'true' : 'false'}
            aria-autocomplete="list"
            autocomplete="off"
            spellcheck="false"
            value={input()}
            onInput={event => {
              setInput(event.currentTarget.value);
              resetSelection();
            }}
            onKeyDown={onKeyDown}
            placeholder="Search Solid Bits…"
          />
          <button
            type="button"
            class="search-dismiss"
            onClick={() => (input() ? clear() : props.onClose())}
            aria-label={input() ? 'Clear search' : 'Close search'}
          >
            <Show when={!input()}>
              <kbd>esc</kbd>
            </Show>
            <Glyph icon={Cancel01Icon} size={16} />
          </button>
        </div>

        <div ref={el => (resultsEl = el)} class="search-results">
          <div id="search-results" role="listbox" aria-label="Search results" hidden={!rows().length}>
            <For each={groups()}>
              {group => (
                <Show when={group.items.length > 0}>
                  <div role="group" aria-label={group.title}>
                    <div class="search-group-label">{group.title}</div>
                    <div class={group.grid ? 'search-shortcuts' : 'search-list'}>
                      <For each={group.items}>
                        {item => {
                          const index = () => rows().indexOf(item);
                          const context = item.context ?? item.category;
                          return (
                            <div
                              id={'search-result-' + index()}
                              class="search-row"
                              role="option"
                              aria-selected={selected() === index() ? 'true' : 'false'}
                              onPointerMove={event => {
                                if (event.pointerType === 'mouse' && (event.movementX || event.movementY))
                                  setSelectedHref(item.href);
                              }}
                              onMouseDown={event => event.preventDefault()}
                              onClick={() => select(item)}
                            >
                              <span class="search-row-icon">
                                <Glyph icon={item.icon ?? Search01Icon} size={18} />
                              </span>
                              <span class="search-row-text">
                                <span class="search-row-title">{highlighted(item.name)}</span>
                                <Show when={context}>
                                  <span class="search-row-meta">{context}</span>
                                </Show>
                              </span>
                              <span class="search-row-trail">
                                <Glyph icon={ArrowRight01Icon} size={16} />
                              </span>
                            </div>
                          );
                        }}
                      </For>
                    </div>
                  </div>
                </Show>
              )}
            </For>
          </div>
          <Show when={!rows().length}>
            <div class="search-no-results">
              <span class="search-row-icon">
                <Glyph icon={Search01Icon} size={21} />
              </span>
              <p role="status">
                No results for <strong>“{query()}”</strong>
              </p>
              <button type="button" onClick={clear}>
                Clear search
              </button>
            </div>
          </Show>
        </div>

        <div class="search-footer">
          <div class="search-hints" aria-hidden="true">
            <span>
              <kbd>
                <Glyph icon={ArrowUp01Icon} size={13} />
              </kbd>
              <kbd>
                <Glyph icon={ArrowDown01Icon} size={13} />
              </kbd>
              Navigate
            </span>
            <span>
              <kbd>
                <Glyph icon={ArrowTurnBackwardIcon} size={13} />
              </kbd>{' '}
              Open
            </span>
          </div>
          <span role="status">
            {query() && rows().length ? rows().length + (rows().length === 1 ? ' result' : ' results') : ''}
          </span>
        </div>
      </div>
    </dialog>
  );
}
