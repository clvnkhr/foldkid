// The first 27 cards predate all the early-learning rooms. The 10- and
// 20-activity releases stored individual activities in the following order.
// Keep these positions independent of the live list. null = retired activity.
const firstActivity = 27
const oldActivities = [
  27, 27, null, null, 28, 28, 28, 29, 29, 29,
  27, 27, null, 27, 30, 30, 31, 29, 31, 31,
] as const
const oldWorkshop = 28

// Untagged room lists had Build & Roll between Pond and Woodland. The old
// 10-activity list and the new room list both have 37 cards, so lengths alone
// cannot identify a new save. New exports carry the stable translation keys.
export const legacyLandingMap = (length: number): readonly (number | null)[] =>
  Array.from({ length }, (_, index) => {
    if (index < firstActivity) return index
    if (length === 37 || length === 47) return oldActivities[index - firstActivity] ?? null
    return index === oldWorkshop ? null : index > oldWorkshop ? index - 1 : index
  })

export const mergeActivityOrder = (order: readonly number[], map: readonly (number | null)[]): number[] =>
  [...new Set(order.map(index => map[index]).filter((index): index is number => index != null))]

export const mergeActivityVisibility = (hidden: readonly boolean[], map: readonly (number | null)[], index: number): boolean =>
  map.includes(index) && map.every((target, old) => target !== index || hidden[old] === true)
