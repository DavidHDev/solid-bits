import type { JSX } from '@solidjs/web';
import { useNearOnce } from './hooks/useNearOnce';

export default function Reveal(props: { class?: string; children?: JSX.Element }) {
  const [ref, entered] = useNearOnce('0px 0px -48px');
  return (
    <div ref={ref} class={props.class} data-reveal={entered() ? 'visible' : 'waiting'}>
      {props.children}
    </div>
  );
}
