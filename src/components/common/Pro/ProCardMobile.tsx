import { createSignal, onSettled } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { ArrowRightIcon } from '@/components/icons/Icons';
import { PRO_CATEGORIES, PRO_COUNTS, type ProMediaItem } from '@/constants/Pro';
import { proLinkProps } from '@/utils/pro';
import ProMedia from './ProMedia';
import './ProCardMobile.css';

const REVEAL_SCROLL_Y = 240;
const FEATURED = PRO_CATEGORIES.default.items[0];
const FEATURED_ITEM: ProMediaItem = {
  ...FEATURED,
  media: { poster: FEATURED.media?.poster, animated: FEATURED.media?.animated }
};

export default function ProCardMobile() {
  const location = useLocation();
  const [visible, setVisible] = createSignal(false);
  const link = () =>
    proLinkProps('/', 'mobile-bar', {
      extra: { category: location.pathname.split('/').filter(Boolean)[0] || 'unknown', item: FEATURED.slug }
    });

  onSettled(() => {
    const update = () => setVisible(window.scrollY >= REVEAL_SCROLL_Y);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  });

  return (
    <aside class={['pro-mobile-shell', { 'is-visible': visible() }]} aria-hidden={visible() ? 'false' : 'true'}>
      <a {...link()} class="pro-mobile-bar" tabindex={visible() ? undefined : -1} aria-label="Explore React Bits Pro">
        <span class="pro-mobile-bar-image" aria-hidden="true">
          <ProMedia item={FEATURED_ITEM} />
        </span>
        <span class="pro-mobile-bar-text">
          <span class="pro-mobile-bar-label">
            {PRO_COUNTS.total.toLocaleString('en-US')} items for humans and AI agents
          </span>
          <strong>Explore React Bits Pro</strong>
        </span>
        <span class="pro-mobile-bar-cta">
          <ArrowRightIcon size={13} />
        </span>
      </a>
    </aside>
  );
}
