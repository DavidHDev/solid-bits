import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import ProPillars from '@/components/common/Pro/ProPillars';
import HugeiconsIcon from '@/components/icons/HugeiconsIcon';
import { PRO_LIBRARY_SUMMARY } from '@/constants/Pro';
import { proLinkProps } from '@/utils/pro';
import Reveal from '../Reveal';
import './ProSpotlight.css';

const PLACEMENT = 'landing-pro-spotlight';

const cta = proLinkProps('/', PLACEMENT);

export default function ProSpotlight() {
  return (
    <section class="ln-prospot-section" aria-labelledby="ln-prospot-title">
      <Reveal class="ln-prospot-inner">
        <header class="ln-prospot-header">
          <div class="ln-prospot-copy">
            <h2 id="ln-prospot-title">Also building with React?</h2>
            <p>
              React Bits Pro has {PRO_LIBRARY_SUMMARY} for React, with source you can edit. It is from the maker of
              Solid Bits, and there is no Solid version.
            </p>
          </div>

          <a class="ln-prospot-btn ln-prospot-btn--primary" {...cta}>
            Explore React Bits Pro
            <HugeiconsIcon icon={ArrowRight02Icon} size={17} strokeWidth={1.8} />
          </a>
        </header>

        <ProPillars placement="landing-pro" />
      </Reveal>
    </section>
  );
}
