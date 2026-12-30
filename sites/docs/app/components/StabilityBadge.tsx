import {STABILITY} from '../shared/content.ts';
import type {Stability} from '../shared/types.ts';

export function StabilityBadge({
  stability,
  size = 'normal',
}: {
  stability: Stability;
  size?: 'small' | 'normal';
}) {
  const details = STABILITY[stability];

  return (
    <span
      class="StabilityBadge"
      data-stability={stability}
      data-size={size}
      title={details.description}
    >
      <span class="StabilityBadge-dot" aria-hidden="true" />
      {size === 'small' ? details.short : details.label}
    </span>
  );
}
