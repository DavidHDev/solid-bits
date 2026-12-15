import { Match, Switch, createSignal, onCleanup } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { copyText } from '@/utils/aiExport';
import { CheckIcon, CopyIcon, XIcon } from './icons';

export default function CopyAction(props: {
  text: string;
  label: string;
  class?: string;
  size?: number;
  children?: JSX.Element;
}) {
  const [feedback, setFeedback] = createSignal('');
  let timer = 0;
  onCleanup(() => window.clearTimeout(timer));
  const copy = async () => {
    const success = await copyText(props.text);
    window.clearTimeout(timer);
    setFeedback(success ? 'Copied' : 'Copy failed');
    timer = window.setTimeout(() => setFeedback(''), 1600);
  };
  return (
    <button type="button" class={props.class} onClick={copy} aria-label={feedback() || props.label} aria-live="polite">
      {props.children}
      <Switch>
        <Match when={!feedback()}>
          <CopyIcon size={props.size ?? 14} strokeWidth={1.75} />
        </Match>
        <Match when={feedback() === 'Copied'}>
          <CheckIcon size={props.size ?? 14} strokeWidth={1.75} />
        </Match>
        <Match when={feedback()}>
          <XIcon size={props.size ?? 14} strokeWidth={1.75} />
        </Match>
      </Switch>
    </button>
  );
}
