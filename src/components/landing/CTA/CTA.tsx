import { Show, createMemo } from 'solid-js';
import { TOTAL_COMPONENTS } from '@/constants/Categories';
import { GITHUB_URL } from '@/constants/cli';
import { isLight } from '@/hooks/useTheme';
import { prefersReducedMotion } from '@/utils/motionPreference';
import LandingWaves, { type WaveValues } from '../Hero/LandingWaves';
import { LOOK, presetProps } from '../Hero/gradientLook';
import { useAdaptiveQuality } from '../hooks/useAdaptiveQuality';
import { useInView } from '../hooks/useInView';
import { useNearOnce } from '../hooks/useNearOnce';
import { ArrowRightIcon } from '../icons';
import './CTA.css';

export default function CTA() {
  const [nearRef, near] = useNearOnce('180px');
  const [viewRef, visible] = useInView('0px');
  const step = useAdaptiveQuality(() => visible() && !prefersReducedMotion());
  const values = createMemo<WaveValues>(() => ({
    ...(presetProps('silk', { light: isLight(), defaults: LOOK }) as WaveValues),
    tilt: 58
  }));

  return (
    <div
      class="ln-cta-card"
      ref={el => {
        nearRef(el);
        viewRef(el);
      }}
    >
      <Show when={near() && !prefersReducedMotion()}>
        <div class="ln-cta-bg" aria-hidden="true">
          <LandingWaves values={values()} step={step()} visible={visible()} />
        </div>
      </Show>
      <h2 class="ln-cta-headline">Build something people remember.</h2>

      <p class="ln-cta-sub">
        Start with the free library: {TOTAL_COMPONENTS} animated components for Solid, ready to copy into your project
        and make your own.
      </p>

      <div class="ln-cta-buttons">
        <a href="/get-started/index" class="ln-cta-btn ln-cta-btn--primary">
          Browse components
          <ArrowRightIcon size={15} />
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" class="ln-cta-btn ln-cta-btn--secondary">
          Star on GitHub
        </a>
      </div>
    </div>
  );
}
