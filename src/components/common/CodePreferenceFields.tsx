import { For } from 'solid-js';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import './CodePreferenceFields.css';

type Option = [id: string, name: string, title: string];

const MOTION: Option[] = [
  ['system', 'System', 'Follow your device’s motion setting'],
  ['full', 'Full', 'Play animations across Solid Bits'],
  ['reduced', 'Reduced', 'Reduce animations across Solid Bits']
];

function PreferenceGroup(props: {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={props.label}>
      <span class="code-pref-label">{props.label}</span>
      <div class="code-pref-options">
        <For each={props.options}>
          {option => (
            <button
              type="button"
              class="code-pref-choice"
              title={option[2]}
              aria-pressed={props.value === option[0] ? 'true' : 'false'}
              onClick={() => props.onChange(option[0])}
            >
              {option[1]}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}

export function MotionPreferenceField() {
  const { motionPreference, setMotionPreference } = useMotionPreference();
  return <PreferenceGroup label="Motion" options={MOTION} value={motionPreference()} onChange={setMotionPreference} />;
}
