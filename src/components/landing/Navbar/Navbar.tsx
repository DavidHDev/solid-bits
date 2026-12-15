import { ariaBool } from '@/utils/aria';
import { For, Show, createEffect, createSignal, onSettled } from 'solid-js';
import { useLocation } from '@solidjs/router';
import ThemeToggle from '@/components/common/ThemeToggle';
import { MotionPreferenceField } from '@/components/common/CodePreferenceFields';
import DocsMobileMenu from '@/components/navs/DocsMobileMenu';
import { GithubIcon, SearchIcon } from '@/components/icons/Icons';
import { logoWhite } from '@/assets/logos';
import { GITHUB_URL } from '@/constants/cli';
import { CATEGORIES } from '@/constants/Categories';
import { useSearch } from '@/hooks/useSearch';
import { formatStars, useStars } from '@/hooks/useStars';
import { proLinkProps } from '@/utils/pro';
import './Navbar.css';

const slugify = (value: string) => value.replace(/\s+/g, '-').toLowerCase();
const DOCS_MATCHES = ['/c', '/favorites', ...CATEGORIES.map(category => `/${slugify(category.name)}`)];

const NAV_LINKS = [{ label: 'Docs', to: '/get-started/introduction', match: DOCS_MATCHES }];

const LANDING_PRO_LINK = proLinkProps('/', 'navbar');

const SettingsIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M20 7h-9" />
    <path d="M14 17H5" />
    <circle cx="17" cy="17" r="3" />
    <circle cx="7" cy="7" r="3" />
  </svg>
);

function Preferences(props: { onOpen: () => void }) {
  const [open, setOpen] = createSignal(false);
  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  let wrapper: HTMLDivElement | undefined;
  let trigger: HTMLButtonElement | undefined;

  createEffect(open, isOpen => {
    if (!isOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (!wrapper?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (wrapper?.contains(document.activeElement)) trigger?.focus();
      setOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', dismiss);
    return () => {
      clearTimeout(closeTimer);
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', dismiss);
    };
  });

  onSettled(() => () => clearTimeout(closeTimer));

  return (
    <div
      ref={el => (wrapper = el)}
      class="ln-navbar-prefs-wrapper"
      onPointerEnter={event => {
        clearTimeout(closeTimer);
        if (event.pointerType === 'mouse') {
          props.onOpen();
          setOpen(true);
        }
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !event.currentTarget.querySelector(':focus-visible')) {
          closeTimer = setTimeout(() => setOpen(false), 160);
        }
      }}
      onFocusIn={() => clearTimeout(closeTimer)}
      onFocusOut={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={el => (trigger = el)}
        type="button"
        class="ln-navbar-icon-btn ln-navbar-prefs-trigger"
        aria-label="Preferences"
        aria-expanded={ariaBool(open())}
        aria-controls={open() ? 'code-preferences' : undefined}
        onClick={event => {
          props.onOpen();
          if (event.detail && window.matchMedia('(hover: hover)').matches) setOpen(true);
          else setOpen(current => !current);
        }}
      >
        <SettingsIcon />
      </button>
      <Show when={open()}>
        <div class="ln-navbar-prefs-menu" id="code-preferences">
          <MotionPreferenceField />
        </div>
      </Show>
    </div>
  );
}

export default function Navbar(props: { showDocs?: boolean }) {
  const location = useLocation();
  const stars = useStars();
  const { toggleSearch } = useSearch();
  const [scrolled, setScrolled] = createSignal(false);
  const [menuOpen, setMenuOpen] = createSignal(false);
  let menuButton: HTMLButtonElement | undefined;
  let mobileMenu: HTMLDivElement | undefined;
  let linksEl: HTMLElement | undefined;
  let highlightEl: HTMLDivElement | undefined;

  const docsCategory = () => location.pathname.split('/').filter(Boolean)[0] || 'unknown';
  const docsProLink = () => proLinkProps('/#pricing', 'docs-navbar', { extra: { category: docsCategory() } });
  const formattedStars = () => formatStars(stars());

  const isActive = (match: string[]) =>
    match.some(path => location.pathname === path || location.pathname.startsWith(`${path}/`));

  const handleMobileMenuKey = (event: KeyboardEvent) => {
    if (!menuOpen() || event.defaultPrevented || event.isComposing) return;
    const button = menuButton;
    if (!button) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenuOpen(false);
      button.focus({ preventScroll: true });
      return;
    }
    if (!props.showDocs || event.key !== 'Tab' || !mobileMenu) return;
    const items = mobileMenu.querySelectorAll<HTMLElement>('a[href]:not([tabindex="-1"]), input');
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.target === button && !event.shiftKey) {
      event.preventDefault();
      first.focus();
    } else if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      button.focus({ preventScroll: true });
    }
  };

  const positionHighlight = (el: HTMLElement | null) => {
    if (!el || !highlightEl || !linksEl) return;
    const linkRect = el.getBoundingClientRect();
    const containerRect = linksEl.getBoundingClientRect();
    highlightEl.style.width = `${linkRect.width}px`;
    highlightEl.style.height = `${linkRect.height}px`;
    highlightEl.style.transform = `translateX(${linkRect.left - containerRect.left}px)`;
    highlightEl.style.opacity = '1';
  };

  const getActiveEl = () => linksEl?.querySelector<HTMLElement>('.ln-navbar-link-active') ?? null;

  const handleLinksLeave = () => {
    const active = getActiveEl();
    if (active) positionHighlight(active);
    else if (highlightEl) highlightEl.style.opacity = '0';
  };

  createEffect(
    () => location.pathname,
    () => {
      setMenuOpen(false);
      const links = linksEl;
      if (!links) return;
      const frame = requestAnimationFrame(handleLinksLeave);
      const observer = new ResizeObserver(handleLinksLeave);
      observer.observe(links);
      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
      };
    }
  );

  createEffect(menuOpen, open => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    const wide = window.matchMedia(`(min-width: ${props.showDocs ? 968 : 769}px)`);
    const close = () => wide.matches && setMenuOpen(false);
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  });

  onSettled(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    if (!props.showDocs) {
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.body.style.overflow = '';
    };
  });

  return (
    <header
      class={[
        'ln-navbar',
        props.showDocs ? 'ln-navbar-docs' : 'ln-navbar-landing',
        { 'ln-navbar-scrolled': scrolled() }
      ]}
      onKeyDown={handleMobileMenuKey}
    >
      <div class="ln-navbar-inner">
        <div class="ln-navbar-left">
          <a href="/" class="ln-navbar-logo" aria-label="Solid Bits home">
            <img src={logoWhite} alt="Solid Bits" />
          </a>

          <span class="ln-navbar-divider" aria-hidden="true">
            /
          </span>

          <nav ref={el => (linksEl = el)} class="ln-navbar-links" onMouseLeave={handleLinksLeave}>
            <div ref={el => (highlightEl = el)} class="ln-navbar-link-highlight" />
            <For each={NAV_LINKS}>
              {link => (
                <a
                  class={['ln-navbar-link', { 'ln-navbar-link-active': isActive(link.match) }]}
                  href={link.to}
                  onMouseEnter={event => positionHighlight(event.currentTarget)}
                >
                  {link.label}
                </a>
              )}
            </For>
          </nav>
        </div>

        <div class="ln-navbar-right">
          <Show when={props.showDocs}>
            <button
              type="button"
              class="ln-navbar-icon-btn ln-navbar-search-btn"
              onClick={toggleSearch}
              aria-label="Search"
            >
              <SearchIcon size={15} />
              <span class="ln-navbar-search-text">Search components</span>
              <kbd class="ln-navbar-kbd">/</kbd>
            </button>
          </Show>

          <Show when={props.showDocs}>
            <Preferences onOpen={() => setMenuOpen(false)} />
          </Show>

          <div class="ln-navbar-actions">
            <Show when={props.showDocs}>
              <ThemeToggle />
            </Show>

            <a
              class="ln-navbar-github"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Solid Bits on GitHub, ${formattedStars()} stars`}
            >
              <GithubIcon size={16} />
              <span>{formattedStars()}</span>
            </a>

            <Show
              when={props.showDocs}
              fallback={
                <a {...LANDING_PRO_LINK} class="ln-navbar-pro">
                  <span class="ln-navbar-pro-label ln-navbar-pro-label-desktop">React Bits Pro</span>
                  <span class="ln-navbar-pro-label ln-navbar-pro-label-mobile">Pro</span>
                </a>
              }
            >
              <a {...docsProLink()} class="ln-navbar-pro ln-navbar-pro-docs">
                <span class="ln-navbar-pro-label ln-navbar-pro-label-desktop">React Bits Pro</span>
                <span class="ln-navbar-pro-label ln-navbar-pro-label-mobile">Pro</span>
              </a>
            </Show>
          </div>

          <button
            ref={el => (menuButton = el)}
            type="button"
            class={['ln-navbar-hamburger', { open: menuOpen() }]}
            onClick={event => {
              if (!menuOpen()) event.currentTarget.focus({ preventScroll: true });
              setMenuOpen(open => !open);
            }}
            aria-label="Menu"
            aria-expanded={ariaBool(menuOpen())}
            aria-controls={menuOpen() ? 'mobile-navigation' : undefined}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <Show when={menuOpen() && !props.showDocs}>
          <div class="ln-navbar-mobile-menu" id="mobile-navigation">
            <For each={NAV_LINKS}>
              {link => (
                <a class="ln-navbar-mobile-link" href={link.to} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </a>
              )}
            </For>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="ln-navbar-mobile-link"
              onClick={() => setMenuOpen(false)}
            >
              <span style={{ display: 'inline-flex', 'align-items': 'center', gap: '8px' }}>
                <GithubIcon size={14} /> GitHub
              </span>
              <span style={{ opacity: 0.6 }}>{formattedStars()}</span>
            </a>
          </div>
        </Show>

        <Show when={menuOpen() && props.showDocs}>
          <DocsMobileMenu
            menuRef={el => (mobileMenu = el)}
            onClose={() => setMenuOpen(false)}
            onKeyDown={handleMobileMenuKey}
          />
        </Show>
      </div>
    </header>
  );
}
