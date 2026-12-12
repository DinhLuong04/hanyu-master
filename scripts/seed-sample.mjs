import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const data = JSON.parse(await readFile(new URL('../prisma/sample-curriculum.json', import.meta.url), 'utf8'));
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query('BEGIN');
  await client.query(`INSERT INTO "Curriculum" (id, code, version, "hskScheme", status, "createdAt", "updatedAt")
    VALUES ('sample-curriculum-v1', $1, $2, $3, 'PUBLISHED', now(), now()) ON CONFLICT (code, version) DO NOTHING`,
  [data.code, data.version, data.hskScheme]);
  const curriculum = await client.query('SELECT id FROM "Curriculum" WHERE code = $1 AND version = $2', [data.code, data.version]);
  for (const word of data.vocabulary) {
    const wordId = `sample-word-${createHash('sha256').update(`${data.code}:${data.version}:${word.simplified}`).digest('hex').slice(0, 20)}`;
    await client.query(`INSERT INTO "Vocabulary" (id, "curriculumId", simplified, traditional, pinyin, "meaningVi", level, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7::"HskLevel", now(), now()) ON CONFLICT ("curriculumId", simplified) DO NOTHING`,
    [wordId, curriculum.rows[0].id, word.simplified, word.traditional ?? null, word.pinyin, word.meaningVi, word.level]);
  }
  for (const exam of data.exams) {
    await client.query(`INSERT INTO "Exam" (id, "curriculumId", slug, title, "durationMinutes", published, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, true, now(), now()) ON CONFLICT (slug) DO NOTHING`,
    [`sample-${exam.slug}`, curriculum.rows[0].id, exam.slug, exam.title, exam.durationMinutes]);
    const existing = await client.query('SELECT id FROM "Exam" WHERE slug = $1 AND "curriculumId" = $2', [exam.slug, curriculum.rows[0].id]);
    if (existing.rowCount !== 1) throw new Error('Sample exam slug belongs to another curriculum.');
    for (const [position, question] of exam.questions.entries()) {
      await client.query(`INSERT INTO "ExamQuestion" (id, "examId", position, prompt, options, "correctAnswer", explanation)
        VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT ("examId", position) DO NOTHING`,
      [`sample-${exam.slug}-${position}`, existing.rows[0].id, position, question.prompt, question.options, question.correctAnswer, question.explanation]);
    }
  }
  for (const lesson of data.lessons) {
    await client.query(`INSERT INTO "Lesson" (id, "curriculumId", slug, title, description, level, position, published, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6::"HskLevel", $7, true, now(), now()) ON CONFLICT (slug) DO NOTHING`,
    [`sample-${lesson.slug}`, curriculum.rows[0].id, lesson.slug, lesson.title, lesson.description, lesson.level, lesson.position]);
    const existing = await client.query('SELECT id FROM "Lesson" WHERE slug = $1 AND "curriculumId" = $2', [lesson.slug, curriculum.rows[0].id]);
    if (existing.rowCount !== 1) throw new Error('Sample lesson slug belongs to another curriculum.');
    for (const [position, step] of lesson.steps.entries()) {
      await client.query(`INSERT INTO "LessonStep" (id, "lessonId", position, type, title, content, pinyin, translation, options, "correctAnswer", explanation)
        VALUES ($1, $2, $3, $4::"LessonStepType", $5, $6, $7, $8, $9, $10, $11) ON CONFLICT ("lessonId", position) DO NOTHING`,
      [`sample-${lesson.slug}-${position}`, existing.rows[0].id, position, step.type, step.title, step.content, step.pinyin ?? null, step.translation ?? null, step.options ?? [], step.correctAnswer ?? null, step.explanation ?? null]);
    }
  }
  await client.query('COMMIT');
  console.log('Sample curriculum is available.');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
}
