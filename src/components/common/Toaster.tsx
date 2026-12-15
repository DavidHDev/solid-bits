import { For, Match, Show, Switch } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { dismissToast, toastList, type ToastItem } from '@/hooks/useToast';

const Glyph = (props: { strokeWidth?: number; children: JSX.Element }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width={props.strokeWidth ?? 2}
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    {props.children}
  </svg>
);

const hasIcon = (toast: ToastItem) => Boolean(toast.icon) || toast.severity !== 'secondary';

export default function Toaster() {
  return (
    <section class="sb-toaster" aria-label="Notifications" aria-live="polite">
      <For each={toastList()}>
        {toast => (
          <div
            class="sb-toast"
            data-type={toast.severity}
            data-leaving={toast.leaving ? '' : undefined}
            onClick={() => dismissToast(toast.id)}
          >
            <Show when={hasIcon(toast)}>
              <div data-icon="">
                <Switch>
                  <Match when={toast.icon}>
                    <span aria-hidden="true">{toast.icon}</span>
                  </Match>
                  <Match when={toast.severity === 'success'}>
                    <Glyph strokeWidth={2.2}>
                      <path d="M20 6 9 17l-5-5" />
                    </Glyph>
                  </Match>
                  <Match when={toast.severity === 'error'}>
                    <Glyph>
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" x2="12" y1="8" y2="12" />
                      <line x1="12" x2="12.01" y1="16" y2="16" />
                    </Glyph>
                  </Match>
                  <Match when={toast.severity === 'info'}>
                    <Glyph>
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4" />
                      <path d="M12 8h.01" />
                    </Glyph>
                  </Match>
                </Switch>
              </div>
            </Show>
            <div data-content="">
              <div data-title="">{toast.summary}</div>
            </div>
          </div>
        )}
      </For>
    </section>
  );
}
