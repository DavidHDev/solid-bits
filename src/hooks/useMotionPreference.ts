import { getMotionPreference, setMotionPreference } from '@/utils/motionPreference';

export function useMotionPreference() {
  return { motionPreference: getMotionPreference, setMotionPreference };
}
