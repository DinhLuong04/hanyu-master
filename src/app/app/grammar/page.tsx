import { Suspense } from "react";
import { findGrammar } from "@/features/grammar/grammar";
import { GrammarQuiz } from "@/features/grammar/grammar-quiz";
import styles from "@/features/grammar/grammar.module.css";

export default function GrammarPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<p role="status">Đang tải ngữ pháp…</p>}><GrammarContent searchParams={searchParams} /></Suspense>;
}

async function GrammarContent({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const lessons = findGrammar(query);
  return <>
    <div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Ngữ pháp</p><h1>Ngữ pháp</h1></div></div>
    <section className="roadmap-intro"><p className="eyebrow">NỘI DUNG MẪU · HSK 1</p><h2>Hiểu cấu trúc, thực hành từng bước.</h2><p>Ba điểm ngữ pháp mẫu giúp bạn bắt đầu; đây chưa phải bộ ngữ pháp HSK đầy đủ. Kết quả bài tập chưa được lưu khi bạn rời trang.</p></section>
    <form className="word-search" action="/app/grammar"><label htmlFor="grammar-search">Tìm cấu trúc, chữ Hán hoặc nghĩa tiếng Việt</label><div><input id="grammar-search" name="q" defaultValue={query} maxLength={100} /><button type="submit">Tìm kiếm</button></div></form>
    {lessons.length === 0 ? <div className="dashboard-empty"><h2>Không tìm thấy cấu trúc</h2><p>Hãy thử từ khóa khác.</p></div> : <div className={styles.list}>{lessons.map((lesson) => <article className={styles.card} key={lesson.id}>
      <p className="lesson-meta">{lesson.level} · MẪU</p><h2>{lesson.title}</h2><p><strong>Công thức:</strong> {lesson.formula}</p><p>{lesson.description}</p><p>{lesson.comparison}</p>
      <div className={styles.example}><p lang="zh-Hans">{lesson.example.chinese}</p><p>{lesson.example.pinyin}</p><p>{lesson.example.meaning}</p></div>
      <p><strong>Lưu ý:</strong> {lesson.commonMistake}</p><GrammarQuiz lessonId={lesson.id} question={lesson.question} choices={lesson.choices} />
    </article>)}</div>}
  </>;
}
