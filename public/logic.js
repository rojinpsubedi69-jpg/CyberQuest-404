const COMMON_WRONG = [
  'Assume the item is safe because it looks familiar.',
  'Ignore the evidence and take the quickest action.',
  'Share private credentials so another person can verify the issue.',
  'Disable protections without understanding the consequences.'
];

export function makeQuiz(lesson, difficulty = 'Beginner') {
  const prompts = difficulty === 'Beginner'
    ? [
        `In simple terms, what is the main idea of “${lesson.title}”?`,
        'What should you look for to understand this situation?',
        'What is the safest useful action to take?',
        'Which risk should you keep in mind?',
        'Which habit is the best long-term protection?'
      ]
    : difficulty === 'Intermediate'
      ? [
          `Which principle best explains the security objective of “${lesson.title}”?`,
          'Which evidence would be most useful when evaluating the scenario?',
          'Which response best applies the lesson while reducing unnecessary exposure?',
          'Which consequence is most relevant to the risk assessment?',
          'Which control or behaviour provides the most reliable ongoing protection?'
        ]
      : [
          `In a technical review of “${lesson.title}”, which conclusion is most defensible?`,
          'Which evidence most directly supports a reliable assessment of the situation?',
          'Which control best reduces the identified risk while preserving legitimate use?',
          'Which residual risk or limitation should be documented?',
          'Which validation step best demonstrates that the protection is working?'
        ];
  const wrongPool = difficulty === 'Beginner'
    ? COMMON_WRONG
    : difficulty === 'Intermediate'
      ? [
          'Rely on one visual indicator without checking the surrounding context.',
          'Apply broad permissions or access because it is more convenient.',
          'Skip independent verification when the request appears familiar.',
          'Treat the absence of an obvious warning as proof that the situation is safe.'
        ]
      : [
          'Rely exclusively on one telemetry source without validating assumptions.',
          'Treat a control as effective without testing its operation or coverage.',
          'Expand the activity beyond the authorised scope to gather more information.',
          'Prioritise a generic severity label without considering asset and business context.'
        ];
  return lesson.questions.map((q, i) => {
    const wrongs = wrongPool.filter(x => x !== q.answer).slice(0, 3);
    const options = [q.answer, ...wrongs];
    const shift = (lesson.id * 7 + i * 3) % options.length;
    const rotated = options.slice(shift).concat(options.slice(0, shift));
    return {
      id: `${lesson.id}-${i + 1}`,
      prompt: prompts[i],
      choices: rotated,
      answer: rotated.indexOf(q.answer),
      explanation: q.explanation,
      concept: ['core idea', 'evidence', 'safe action', 'risk', 'protective habit'][i],
      difficulty
    };
  });
}

export function scoreQuiz(questions, answers) {
  const correct = questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
  return { correct, total: questions.length, percent: questions.length ? Math.round(correct / questions.length * 100) : 0 };
}

export function competencyFor(score) {
  if (score >= 90) return 'Proficient';
  if (score >= 75) return 'Developing';
  if (score >= 50) return 'Learning';
  return 'Learning';
}

export function recommendedDifficulty(history = []) {
  if (history.length < 3) return 'Beginner';
  const recent = history.slice(-5);
  const average = recent.reduce((sum, x) => sum + x, 0) / recent.length;
  if (average >= 88) return 'Advanced';
  if (average >= 68) return 'Intermediate';
  return 'Beginner';
}

export function skillDelta(baseline, latest) {
  if (baseline == null || latest == null) return null;
  return latest - baseline;
}

export function getUnlockedLessonIds(completedIds, total = 100, startLessonId = 1) {
  const completed = new Set(completedIds);
  const start = Math.max(1, Math.min(total, Number(startLessonId) || 1));
  const unlocked = [];
  for (let id = 1; id <= total; id += 1) {
    // Earlier lessons remain available for optional review. The placement
    // starting point is unlocked without pretending earlier lessons were passed.
    if (id < start || id === start || completed.has(id - 1)) unlocked.push(id);
  }
  return unlocked;
}

export function validateSkillEvidence(evidence) {
  return Boolean(
    evidence && typeof evidence.skill === 'string' &&
    Number.isFinite(evidence.score) && evidence.score >= 0 && evidence.score <= 100 &&
    Array.isArray(evidence.criteria) && evidence.criteria.length > 0
  );
}
