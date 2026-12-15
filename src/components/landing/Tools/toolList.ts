import { Image02Icon, PaintBoardIcon, Shapes01Icon, Video01Icon, VolumeHighIcon } from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@/components/icons/HugeiconsIcon';
import { ImageIcon, PaletteIcon, ShapesIcon, VideoIcon, Volume2Icon, type LucideProps } from '../icons';
import type { JSX } from '@solidjs/web';

export type Tool = {
  id: string;
  label: string;
  tagline: string;
  path: string;
  icon: (props: LucideProps) => JSX.Element;
  hugeicon: IconSvgElement;
};

export const TOOLS: Tool[] = [
  {
    id: 'background-studio',
    label: 'Background Studio',
    tagline: 'Animated backgrounds',
    path: '/tools/background-studio',
    icon: PaletteIcon,
    hugeicon: PaintBoardIcon
  },
  {
    id: 'center-stage',
    label: 'Center Stage',
    tagline: 'Product shots and mockups',
    path: '/tools/center-stage',
    icon: VideoIcon,
    hugeicon: Video01Icon
  },
  {
    id: 'shape-magic',
    label: 'Shape Magic',
    tagline: 'Logo marks and 3D materials',
    path: '/tools/shape-magic',
    icon: ShapesIcon,
    hugeicon: Shapes01Icon
  },
  {
    id: 'texture-lab',
    label: 'Texture Lab',
    tagline: 'Photo and video effects',
    path: '/tools/texture-lab',
    icon: ImageIcon,
    hugeicon: Image02Icon
  },
  {
    id: 'sound-lab',
    label: 'Sound Lab',
    tagline: 'Interface and video sounds',
    path: '/tools/sound-lab',
    icon: Volume2Icon,
    hugeicon: VolumeHighIcon
  }
];
