import { Loading, Show, createSignal, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import ProCard from '@/components/common/Pro/ProCard';
import ProCardMobile from '@/components/common/Pro/ProCardMobile';
import Navbar from '@/components/landing/Navbar/Navbar';
import Sidebar from '@/components/navs/Sidebar';

const SIDEBAR_QUERY = '(min-width: 968px)';
const MOBILE_BAR_QUERY = '(max-width: 1000px)';

const matches = (query: string) => typeof window !== 'undefined' && window.matchMedia(query).matches;

export default function DocsLayout(props: { children?: JSX.Element }) {
  const [showSidebar, setShowSidebar] = createSignal(matches(SIDEBAR_QUERY));
  const [showMobileBar, setShowMobileBar] = createSignal(matches(MOBILE_BAR_QUERY));

  onSettled(() => {
    const sidebar = window.matchMedia(SIDEBAR_QUERY);
    const mobileBar = window.matchMedia(MOBILE_BAR_QUERY);
    const update = () => {
      setShowSidebar(sidebar.matches);
      setShowMobileBar(mobileBar.matches);
    };
    sidebar.addEventListener('change', update);
    mobileBar.addEventListener('change', update);
    return () => {
      sidebar.removeEventListener('change', update);
      mobileBar.removeEventListener('change', update);
    };
  });

  return (
    <main class="app-container docs-app">
      <Navbar showDocs />
      <section class="category-wrapper">
        <Show when={showSidebar()}>
          <Sidebar />
        </Show>
        <Loading fallback={<div class="category-page" />}>{props.children}</Loading>
        <Show when={!showMobileBar()}>
          <aside class="right-panel" aria-label="React Bits Pro">
            <div class="right-panel-inner">
              <ProCard />
            </div>
          </aside>
        </Show>
      </section>
      <Show when={showMobileBar()}>
        <ProCardMobile />
      </Show>
    </main>
  );
}
