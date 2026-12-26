import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, STAGES, CAREERS, LABS } from '../public/curriculum.js';
import { makeQuiz, scoreQuiz, recommendedDifficulty, getUnlockedLessonIds, validateSkillEvidence } from '../public/logic.js';

test('curriculum contains 50 complete lessons in 10 stages', () => {
  assert.equal(LESSONS.length, 50);
  assert.equal(STAGES.length, 10);
  for (let i = 0; i < 50; i += 1) {
    const lesson = LESSONS[i];
    assert.equal(lesson.id, i + 1);
    assert.ok(lesson.title);
    assert.ok(lesson.objective);
    assert.ok(lesson.explanations.Beginner);
    assert.ok(lesson.explanations.Intermediate);
    assert.ok(lesson.explanations.Advanced);
    assert.equal(lesson.questions.length, 5);
  }
});

test('each lesson produces five four-choice questions with an answer key', () => {
  for (const lesson of LESSONS) {
    for (const level of ['Beginner','Intermediate','Advanced']) {
      const quiz = makeQuiz(lesson, level);
      assert.equal(quiz.length, 5);
      for (const question of quiz) {
        assert.equal(question.choices.length, 4);
        assert.ok(question.answer >= 0 && question.answer < 4);
        assert.ok(question.explanation.length > 12);
      }
    }
  }
});

test('quiz score and adaptive difficulty thresholds behave as expected', () => {
  const quiz = makeQuiz(LESSONS[0]);
  assert.deepEqual(scoreQuiz(quiz, quiz.map(q => q.answer)), { correct:5, total:5, percent:100 });
  assert.equal(recommendedDifficulty([]), 'Beginner');
  assert.equal(recommendedDifficulty([90,92,95]), 'Advanced');
  assert.equal(recommendedDifficulty([70,75,80]), 'Intermediate');
  assert.equal(recommendedDifficulty([20,40,50]), 'Beginner');
});

test('lesson unlocking only releases the next sequential lesson', () => {
  assert.deepEqual(getUnlockedLessonIds([]).slice(0,3), [1]);
  assert.deepEqual(getUnlockedLessonIds([1,2]).slice(0,4), [1,2,3]);
  assert.deepEqual(getUnlockedLessonIds([],50,6).slice(0,7), [1,2,3,4,5,6]);
  assert.deepEqual(getUnlockedLessonIds([],50,21).slice(19,22), [20,21]);
});

test('career explorer and practice lab data are present', () => {
  assert.equal(CAREERS.length, 15);
  assert.ok(LABS.length >= 8);
  for (const career of CAREERS) assert.ok(career.title && career.tasks.length && career.skills.length);
});

test('skill evidence validation rejects malformed scores', () => {
  assert.equal(validateSkillEvidence({skill:'Phishing',score:82,criteria:[{passed:true}]}), true);
  assert.equal(validateSkillEvidence({skill:'Phishing',score:120,criteria:[{passed:true}]}), false);
  assert.equal(validateSkillEvidence({skill:'Phishing',score:80,criteria:[]}), false);
});
