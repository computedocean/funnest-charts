/** Room added past the data when a steady range has to move (a share of the data's height). */
const HEADROOM = 0.1;
/** The data may shrink to this share of the range before the range closes in on it. */
const LOOSE = 0.65;

/**
 * 리플레이: the range an axis keeps while bars play one after another. Fitted anew at every bar the
 * candles already on screen move up and down each time (an earthquake, at 10x); this way the range
 * stays while the data fits in it, and when it has to move it takes some room for the bars to come.
 * `held` is the range so far (null: none yet, the data's own), [min, max] what the data needs now.
 */
export function steadyRange(held: readonly [number, number] | null, min: number, max: number): [number, number] {
  if (!held || !Number.isFinite(min) || !Number.isFinite(max) || !(max > min)) return [min, max];
  const [lo, hi] = held;
  const span = max - min;
  const loose = span < (hi - lo) * LOOSE;
  if (!loose && min >= lo && max <= hi) return [lo, hi];
  const room = span * HEADROOM;
  // A side standing on 0 (volume, a histogram) has nothing past it; prices above 0 stay above it.
  const below = min === 0 ? 0 : min > 0 ? Math.max(min / 2, min - room) : min - room;
  const above = max === 0 ? 0 : max < 0 ? Math.min(max / 2, max + room) : max + room;
  if (loose) return [below, above];
  // Only the side the data went past moves, unless the other has become far too roomy.
  return [min < lo || min - lo > room * 2 ? below : lo, max > hi || hi - max > room * 2 ? above : hi];
}
