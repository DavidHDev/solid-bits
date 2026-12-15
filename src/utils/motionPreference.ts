import { createSignal } from 'solid-js';

export type MotionPreference = 'system' | 'reduced' | 'full';

const STORAGE_KEY = 'solid-bits-motion';
const device = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : undefined;
const listeners = new Set<() => void>();

const normalize = (value: string | null | undefined): MotionPreference =>
  value === 'reduced' || value === 'full' ? value : 'system';

function readPreference(): MotionPreference {
  try {
    return normalize(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return 'system';
  }
}

let preference: MotionPreference = typeof window !== 'undefined' ? readPreference() : 'system';
const [revision, setRevision] = createSignal(0);

const reduced = () => (preference === 'system' ? Boolean(device?.matches) : preference === 'reduced');

export const getMotionPreference = () => {
  revision();
  return preference;
};

export const prefersReducedMotion = () => {
  revision();
  return reduced();
};

export const scrollBehavior = (): ScrollBehavior => (prefersReducedMotion() ? 'instant' : 'smooth');

export function subscribeMotion(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function sync() {
  document.documentElement.dataset.sbMotion = reduced() ? 'reduced' : 'full';
  setRevision(value => value + 1);
  listeners.forEach(listener => listener());
}

function apply(value: MotionPreference) {
  if (preference === value) return;
  preference = value;
  sync();
}

function persist(value: MotionPreference) {
  try {
    if (value === 'system') window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    return;
  }
}

export function setMotionPreference(value: string) {
  const next = normalize(value);
  persist(next);
  apply(next);
}

if (typeof window !== 'undefined') {
  device?.addEventListener?.('change', () => {
    if (preference === 'system') sync();
  });
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === null) apply(readPreference());
  });
  sync();
}
