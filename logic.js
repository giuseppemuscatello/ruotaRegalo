export const REJECTION_MESSAGE =
  'La fortuna è cieca ma a te non ti vede proprio, non ci sono regali per te. Ritenta.';

const PARTICIPANTS = {
  sara: {
    status: 'sara',
    title: 'Vinci un biglietto per...',
    targetId: 'gazzelle',
  },
  simona: {
    status: 'simona',
    title: 'Vinci ...',
    targetId: 'euro_1000',
  },
};

/**
 * Resolves a player's name to their wheel configuration or rejection message.
 * @param {string | null | undefined} rawName
 */
export function resolveParticipant(rawName) {
  const normalizedName = typeof rawName === 'string' ? rawName.trim().toLowerCase() : '';
  const match = PARTICIPANTS[normalizedName];
  if (match) {
    return {
      ...match,
      normalizedName,
    };
  }
  return {
    status: 'rejected',
    normalizedName,
    message: REJECTION_MESSAGE,
  };
}

/**
 * Returns true when a pointer flick velocity is fast enough to launch the wheel.
 * @param {number} velocityPxPerSec
 * @param {number} [thresholdPxPerSec=450]
 */
export function shouldTriggerSpin(velocityPxPerSec, thresholdPxPerSec = 450) {
  return Math.abs(velocityPxPerSec) >= thresholdPxPerSec;
}

/**
 * Computes the final carousel translateX offset (px) that completes at least
 * `extraSpins` full loops in `direction` and lands centered on `targetIndex`.
 * @param {object} params
 * @param {number} params.currentOffset
 * @param {number} params.itemCount
 * @param {number} params.itemWidth
 * @param {number} params.targetIndex
 * @param {number} [params.extraSpins=5]
 * @param {number} [params.direction=-1]
 */
export function computeRiggedSpinTarget({
  currentOffset,
  itemCount,
  itemWidth,
  targetIndex,
  extraSpins = 5,
  direction = -1,
}) {
  const loopWidth = itemCount * itemWidth;
  const baseTargetOffset = -targetIndex * itemWidth;

  if (direction <= 0) {
    const minOffset = currentOffset - extraSpins * loopWidth;
    const k = Math.ceil((baseTargetOffset - minOffset) / loopWidth);
    return baseTargetOffset - k * loopWidth;
  }

  const maxOffset = currentOffset + extraSpins * loopWidth;
  const k = Math.ceil((maxOffset - baseTargetOffset) / loopWidth);
  return baseTargetOffset + k * loopWidth;
}
