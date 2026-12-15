import { Loading, lazy, onSettled } from 'solid-js';
import Hero from '@/components/landing/Hero/Hero';
import Navbar from '@/components/landing/Navbar/Navbar';

const LandingSections = lazy(async () => {
  if (!window.location.hash && window.requestIdleCallback) {
    await new Promise(resolve => window.requestIdleCallback(resolve, { timeout: 200 }));
  }
  return import('@/components/landing/LandingSections');
});

export default function LandingPage() {
  onSettled(() => {
    document.title = 'Solid Bits - Animated UI Components For Solid';
    const hash = window.location.hash;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  });

  return (
    <section class="landing-wrapper">
      <Navbar />
      <Hero />
      <Loading fallback={null}>
        <LandingSections />
      </Loading>
    </section>
  );
}
