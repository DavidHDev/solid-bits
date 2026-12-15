import { onSettled } from 'solid-js';
import CTA from './CTA/CTA';
import FAQ from './FAQ/FAQ';
import Features from './Features/Features';
import Footer from './Footer/Footer';
import HowItWorks from './HowItWorks/HowItWorks';
import LiveDemo from './LiveDemo/LiveDemo';
import ProSpotlight from './ProSpotlight/ProSpotlight';
import Tools from './Tools/Tools';
import { usePauseOffscreenAnimations } from './hooks/usePauseOffscreenAnimations';

export default function LandingSections() {
  usePauseOffscreenAnimations();

  onSettled(() => {
    const hash = window.location.hash;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  });

  return (
    <>
      <Features />
      <LiveDemo />
      <HowItWorks />
      <ProSpotlight />
      <Tools />
      <FAQ />
      <Footer lead={<CTA />} />
    </>
  );
}
