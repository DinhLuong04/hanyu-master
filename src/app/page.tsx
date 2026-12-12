import Link from "next/link";
import { ArrowRight, BookOpen, Headphones, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-mark";

const skills = ["Nghe", "Nói", "Đọc", "Viết"];

export default function Home() {
  return (
    <main className="marketing-page">
      <header className="marketing-header">
        <Link href="/" className="brand-lockup" aria-label="HanYu Master - trang chủ">
          <BrandMark />
          <span>HanYu <strong>Master</strong></span>
        </Link>
        <nav className="marketing-nav" aria-label="Điều hướng chính">
          <a href="#lo-trinh">Lộ trình</a>
          <a href="#ky-nang">4 kỹ năng</a>
          <Link href="/login">Đăng nhập</Link>
          <Link href="/register" className={buttonVariants({ size: "lg" })}>
            Bắt đầu học <ArrowRight aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles aria-hidden="true" /> HỌC TIẾNG TRUNG THEO NHỊP CỦA BẠN</p>
          <h1 id="hero-title">Từng nét chữ.<br /><span>Từng ngày tiến bộ.</span></h1>
          <p className="hero-description">
            Bắt đầu từ Pinyin, xây nền giao tiếp và từng bước chinh phục HSK 4 —
            với bài học ngắn, lộ trình rõ ràng và phần ôn tập theo tiến độ của bạn.
          </p>
          <div className="hero-actions">
            <Link href="/register" className={buttonVariants({ size: "lg" })}>
              Tạo tài khoản miễn phí <ArrowRight aria-hidden="true" />
            </Link>
            <span className="hero-note">Không cần biết tiếng Trung từ trước</span>
          </div>
          <div className="hero-proof" aria-label="Nội dung chương trình">
            <div><strong>HSK 1–4</strong><span>Lộ trình nhiều cấp độ</span></div>
            <div><strong>4 kỹ năng</strong><span>Học cân bằng mỗi ngày</span></div>
            <div><strong>Tiến độ của bạn</strong><span>Lưu lại sau mỗi buổi</span></div>
          </div>
        </div>

        <div className="hero-art" aria-label="Ví dụ một thẻ từ vựng tiếng Trung">
          <div className="art-orbit art-orbit-one" />
          <div className="art-orbit art-orbit-two" />
          <div className="word-card">
            <div className="word-card-top"><span className="word-card-label">TỪ VỰNG MẪU</span><BookOpen size={18} aria-hidden="true" /></div>
            <p className="hanzi">学习</p>
            <p className="pinyin">xuéxí</p>
            <p className="translation">học tập</p>
            <div className="word-card-divider" />
            <p className="example">我每天学习汉语。</p>
            <p className="example-translation">Tôi học tiếng Trung mỗi ngày.</p>
          </div>
          <div className="floating-note note-a"><span className="note-icon"><Headphones size={16} aria-hidden="true" /></span><span><strong>Nghe &amp; nhắc lại</strong><small>Luyện theo khả năng thiết bị</small></span></div>
          <div className="floating-note note-b"><span className="note-dot" /><span><strong>Học có lộ trình</strong><small>Từ nền tảng đến HSK 4</small></span></div>
        </div>
      </section>

      <section className="skills-strip" id="ky-nang" aria-label="Bốn kỹ năng học">
        <p>Một hành trình học đủ đầy</p>
        <div>{skills.map((skill, index) => <span key={skill}><b>0{index + 1}</b>{skill}</span>)}</div>
      </section>

      <section className="roadmap-section" id="lo-trinh">
        <div className="roadmap-copy">
          <p className="eyebrow">LỘ TRÌNH TỪ MẤT GỐC ĐẾN HSK 4</p>
          <h2>Biết hôm nay học gì,<br />và ngày mai đi đâu.</h2>
          <p>Chia mục tiêu lớn thành những bước nhỏ: làm quen thanh điệu, tích lũy từ vựng, rồi đưa tiếng Trung vào các tình huống đời thường.</p>
        </div>
        <div className="roadmap-levels" aria-label="Các cấp độ trong lộ trình">
          {["Nền tảng", "HSK 1", "HSK 2", "HSK 3", "HSK 4"].map((level, index) => (
            <div className="roadmap-level" key={level}>
              <span className={`roadmap-marker ${index === 0 ? "is-current" : ""}`}>{index === 0 ? "✓" : `0${index}`}</span>
              <div><strong>{level}</strong><small>{index === 0 ? "Pinyin & thanh điệu" : "Bài học theo chủ đề"}</small></div>
              {index < 4 && <span className="roadmap-line" aria-hidden="true" />}
            </div>
          ))}
        </div>
      </section>

      <section className="closing-cta">
        <div><p className="eyebrow">SẴN SÀNG BẮT ĐẦU?</p><h2>Mỗi ngày một chút,<br />tiếng Trung sẽ gần hơn.</h2></div>
        <Link href="/register" className={buttonVariants({ size: "lg" })}>Bắt đầu hành trình <ArrowRight aria-hidden="true" /></Link>
      </section>

      <footer className="marketing-footer">
        <Link href="/" className="brand-lockup"><BrandMark /><span>HanYu <strong>Master</strong></span></Link>
        <span>Học tiếng Trung, từng bước vững vàng.</span>
      </footer>
    </main>
  );
}
