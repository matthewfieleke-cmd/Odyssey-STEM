import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS } from '../data/subjects';
import { getSubjectSubtopics } from '../data/subjectCatalog';
import { ALL_LESSONS } from '../data/lessons';
import {
  MAX_CARD_BACK_CHARS,
  getCardBackTypographyClass,
  resolveLessonCardBackSummary,
  resolveSubtopicCardBackSummary,
} from './cardBackCopy';

test('every subtopic card back across all 8 subjects is complete, relevant, markup-free, and within card capacity', () => {
  let count = 0;
  for (const subject of SUBJECTS) {
    const subtopics = getSubjectSubtopics(subject.id);
    for (const sub of subtopics) {
      count += 1;
      const copy = resolveSubtopicCardBackSummary(sub);
      assert.ok(
        copy.length >= 40,
        `Subtopic ${sub.id} rear copy too short (${copy.length}): "${copy}"`
      );
      assert.ok(
        copy.length <= MAX_CARD_BACK_CHARS,
        `Subtopic ${sub.id} rear copy exceeds ${MAX_CARD_BACK_CHARS} chars (${copy.length}): "${copy}"`
      );
      assert.ok(
        !copy.includes('...') && !copy.includes('…'),
        `Subtopic ${sub.id} rear copy contains ellipsis truncation: "${copy}"`
      );
      assert.ok(
        !copy.includes('`') && !copy.includes('{{') && !copy.includes('}}'),
        `Subtopic ${sub.id} rear copy leaked raw markup: "${copy}"`
      );
      assert.match(
        copy,
        /[.?!)]$/,
        `Subtopic ${sub.id} rear copy must end with complete terminal punctuation: "${copy}"`
      );
    }
  }
  assert.ok(count >= 58, `Expected at least 58 subtopics, checked ${count}`);
});

test('every lesson card back across all 424+ lessons is complete, relevant, markup-free, and within card capacity', () => {
  assert.ok(ALL_LESSONS.length >= 420);
  for (const lesson of ALL_LESSONS) {
    const copy = resolveLessonCardBackSummary(lesson);
    assert.ok(
      copy.length >= 35,
      `Lesson ${lesson.id} rear copy too short (${copy.length}): "${copy}"`
    );
    assert.ok(
      copy.length <= MAX_CARD_BACK_CHARS,
      `Lesson ${lesson.id} rear copy exceeds ${MAX_CARD_BACK_CHARS} chars (${copy.length}): "${copy}"`
    );
    assert.ok(
      !/(?:\.\.\.|…)\s*$/.test(copy),
      `Lesson ${lesson.id} rear copy ends with ellipsis truncation: "${copy}"`
    );
    assert.ok(
      !copy.includes('`') && !copy.includes('{{') && !copy.includes('}}'),
      `Lesson ${lesson.id} rear copy leaked raw markup: "${copy}"`
    );
    assert.match(
      copy,
      /[.?!")]$/,
      `Lesson ${lesson.id} rear copy must end with complete terminal punctuation: "${copy}"`
    );
  }
});

test('adaptive card-back typography classes scale smoothly across character budgets', () => {
  assert.match(getCardBackTypographyClass(64), /text-\[10px\]/);
  assert.match(getCardBackTypographyClass(98), /text-\[9\.2px\]/);
  assert.match(getCardBackTypographyClass(125), /text-\[8\.6px\]/);
  assert.match(getCardBackTypographyClass(144), /text-\[8\.1px\]/);
});
