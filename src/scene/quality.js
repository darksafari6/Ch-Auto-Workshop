// FPS is measured while actually rendering; pauses do not count toward the sample.
export function chooseQuality(initial, fps, thresholds) {
  if (initial === 'low' || fps < thresholds.low) return 'low';
  if (initial === 'medium' || fps < thresholds.medium) return 'medium';
  return 'high';
}
