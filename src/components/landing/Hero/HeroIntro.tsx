import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import HugeiconsIcon from '@/components/icons/HugeiconsIcon';
import { TOTAL_COMPONENTS } from '@/constants/Categories';
import { GITHUB_URL } from '@/constants/cli';
import HeroChip from './HeroChip';

export default function HeroIntro() {
  return (
    <header class="lh-top">
      <HeroChip />
      <h1 class="lh-title">
        Animated Solid components <br />
        for memorable websites.
      </h1>
      <p class="lh-lede">
        <span>
          Customize <strong>{TOTAL_COMPONENTS} free Solid components</strong>
          <span class="lh-lede-detail"> in your browser</span>.
        </span>{' '}
        <span>
          Copy the code or let <span class="lh-lede-detail">your </span>AI
          <span class="lh-lede-detail"> agent</span> install them.
        </span>
      </p>
      <div class="lh-actions">
        <a href="/get-started/index" class="lh-btn lh-btn--primary">
          Browse components
          <HugeiconsIcon icon={ArrowRight02Icon} size={17} strokeWidth={1.8} />
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" class="lh-btn lh-btn--ghost">
          Star on GitHub
        </a>
      </div>
      <div class="lh-audience" />
    </header>
  );
}
