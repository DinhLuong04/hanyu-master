export type Rating = "AGAIN" | "HARD" | "GOOD" | "EASY";
type CardState = { repetitions: number; intervalDays: number; easeFactor: number };
const quality: Record<Rating, number> = { AGAIN: 1, HARD: 3, GOOD: 4, EASY: 5 };

/** SM-2 quality mapping: again=1, hard=3, good=4, easy=5; intervals are whole days. */
export function scheduleReview(state: CardState, rating: Rating, reviewedAt: Date) {
  const score = quality[rating];
  const repetitions = score < 3 ? 0 : state.repetitions + 1;
  const intervalDays = score < 3 || repetitions === 1 ? 1 : repetitions === 2 ? 6 : Math.max(1, Math.round(state.intervalDays * state.easeFactor));
  const easeFactor = Math.max(1.3, state.easeFactor + 0.1 - (5 - score) * (0.08 + (5 - score) * 0.02));
  return { repetitions, intervalDays, easeFactor, nextReviewAt: new Date(reviewedAt.getTime() + intervalDays * 86_400_000) };
}
