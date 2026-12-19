import type { AvatarConfig, ChildProfile, SubjectProgress } from './types'

export function defaultPreferencesForAge(age: number): ChildProfile['preferences'] {
  return {
    speechRate: age <= 6 ? 0.8 : 0.9,
    autoSpeak: true,
    autoAdvanceMs: age <= 6 ? 4000 : 3500,
  }
}

export function emptySubjectProgress(firstStageId?: string): SubjectProgress {
  return {
    unlockedStageIds: firstStageId ? [firstStageId] : [],
    completedStageIds: [],
    skippedStageIds: [],
    missions: {},
    history: [],
  }
}

export function createProfile(input: { displayName: string; age: number; avatar: AvatarConfig }): ChildProfile {
  return {
    id: `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    displayName: input.displayName.trim(),
    age: input.age,
    avatar: input.avatar,
    preferences: defaultPreferencesForAge(input.age),
    progress: {},
    achievements: [],
    shells: 0,
    createdAt: new Date().toISOString(),
  }
}
