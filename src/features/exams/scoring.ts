type Question = { id: string; correctAnswer: string };
type Answer = { questionId: string; value: string };

export function scoreExam(questions: readonly Question[], answers: readonly Answer[]): number {
  if (!questions.length) return 0;
  const selected = new Map(answers.map((answer) => [answer.questionId, answer.value]));
  const correct = questions.filter((question) => selected.get(question.id) === question.correctAnswer).length;
  return Math.round(correct * 100 / questions.length);
}
