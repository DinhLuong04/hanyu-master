export type TraditionalHskLevel = "HSK1" | "HSK2" | "HSK3" | "HSK4";

const cumulativeVocabularyTargets: Record<TraditionalHskLevel, number> = {
  HSK1: 150,
  HSK2: 300,
  HSK3: 600,
  HSK4: 1200,
};

export function getCumulativeVocabularyTarget(level: TraditionalHskLevel): number {
  return cumulativeVocabularyTargets[level];
}
