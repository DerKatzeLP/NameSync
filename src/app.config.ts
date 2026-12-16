import type { Gender } from '@/selection'

export const appConfig = {
  storageKey: 'namesync.selection.v1',
  catalogVersion: 'names-1',
  resetDelaySeconds: 5,
  swipeDistance: 60,
  roundWeights: {
    arena: 45,
    duel: 35,
    swipe: 20,
  },
  features: {
    genders: {
      unisex: false,
      male: true,
      female: true,
    } satisfies Record<Gender, boolean>,
  },
} as const

export function isGenderEnabled(gender: Gender): boolean {
  return appConfig.features.genders[gender]
}
