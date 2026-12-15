import { createSignal, onSettled } from 'solid-js';
import { prefersReducedMotion } from '@/utils/motionPreference';

const DESKTOP_POINTER_QUERY = '(min-width: 968px) and (hover: hover) and (pointer: fine)';

type NetworkInformation = EventTarget & { saveData?: boolean; effectiveType?: string };

const getConnection = () =>
  (navigator as Navigator & { connection?: NetworkInformation }).connection as NetworkInformation | undefined;

const getPreference = (requirePointer: boolean) => {
  if (typeof window === 'undefined') return false;
  const precisePointer = window.matchMedia(DESKTOP_POINTER_QUERY).matches;
  const connection = getConnection();
  const constrained = Boolean(connection?.saveData) || ['slow-2g', '2g'].includes(connection?.effectiveType ?? '');
  return (!requirePointer || precisePointer) && !constrained;
};

export function usePreviewMediaAllowed(options: { requirePointer?: boolean } = {}) {
  const requirePointer = options.requirePointer ?? true;
  const [allowed, setAllowed] = createSignal(getPreference(requirePointer));
  onSettled(() => {
    const pointerQuery = window.matchMedia(DESKTOP_POINTER_QUERY);
    const update = () => setAllowed(getPreference(requirePointer));
    pointerQuery.addEventListener('change', update);
    getConnection()?.addEventListener?.('change', update);
    update();
    return () => {
      pointerQuery.removeEventListener('change', update);
      getConnection()?.removeEventListener?.('change', update);
    };
  });
  return () => allowed() && !prefersReducedMotion();
}
