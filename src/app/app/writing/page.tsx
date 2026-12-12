import { WritingPractice } from "@/features/writing/writing-practice";
import { publicWritingExercises } from "@/features/writing/exercises";

export default function WritingPage() {
  return <>
    <div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Luyện viết</p><h1>Luyện viết</h1></div></div>
    <section className="roadmap-intro"><p className="eyebrow">BÀI TẬP MẪU · HSK 1</p><h2>Tập viết và sắp xếp câu.</h2><p>Thử chuyển câu tiếng Việt sang chữ Hán giản thể. Hệ thống so khớp với câu mẫu sau khi bỏ khoảng trắng và dấu câu; cách diễn đạt khác có thể vẫn đúng. Kết quả chưa được lưu khi rời trang.</p><p>Phần này chưa kiểm tra thứ tự nét hoặc chữ viết tay.</p></section>
    <WritingPractice exercises={publicWritingExercises()} />
  </>;
}
