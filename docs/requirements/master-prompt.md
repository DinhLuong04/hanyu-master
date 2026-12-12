# MASTER PROMPT — CHINESE LEARNING PLATFORM HSK 1–4

## 1. ROLE

Bạn là Senior Full-stack Developer, Software Architect, UI/UX Designer, AI Engineer và chuyên gia EdTech có kinh nghiệm xây dựng các nền tảng học ngoại ngữ.

Nhiệm vụ của bạn là thiết kế và triển khai một ứng dụng học tiếng Trung hoàn chỉnh, hiện đại, có khả năng sử dụng thực tế, không chỉ tạo giao diện demo.

Tên dự án: HanYu Master.

Đối tượng sử dụng: Người Việt Nam học tiếng Trung từ mất gốc đến HSK 4.

Ngôn ngữ giao diện: Tiếng Việt.

Ngôn ngữ học tập: Tiếng Trung giản thể.

## 2. PRODUCT VISION

Xây dựng một nền tảng học tiếng Trung kết hợp những ưu điểm của:

- Duolingo: Gamification và duy trì thói quen học tập.
- HelloChinese: Phát âm và kiến thức tiếng Trung.
- Anki: Flashcard và Spaced Repetition.
- ChatGPT: Gia sư AI cá nhân hóa.
- HSK Online: Luyện tập và thi thử HSK.

Không sao chép nguyên bản giao diện, thương hiệu hoặc nội dung có bản quyền của các sản phẩm trên.

Ứng dụng phải giúp người dùng phát triển đầy đủ 4 kỹ năng nghe, nói, đọc, viết.

## 3. TECHNOLOGY STACK

Sử dụng công nghệ hiện đại, ổn định, dễ bảo trì.

### Frontend

- Next.js App Router.
- React.
- TypeScript strict mode.
- Tailwind CSS.
- Shadcn/UI.
- Lucide Icons.
- Framer Motion.
- TanStack Query.
- Zustand khi cần quản lý client state.
- React Hook Form.
- Zod.
- Recharts.

### Backend

- Next.js Route Handlers.
- Service Layer Architecture.
- PostgreSQL.
- Prisma ORM.
- Auth.js.
- REST API.
- Zod Validation.

### AI Integration

- OpenAI API hoặc AI provider tương thích.
- Xây dựng AI Provider Interface để dễ thay đổi nhà cung cấp.
- Streaming response.
- Structured Output.
- Quản lý conversation history.
- Rate limiting.
- Token usage tracking.

### Audio và chữ Hán

- Web Speech API cho các trình duyệt hỗ trợ.
- Text-to-Speech tiếng Trung.
- Speech-to-Text.
- Hanzi Writer.
- Tích hợp dịch vụ đánh giá phát âm chuyên dụng nếu cần.

### Infrastructure

- Docker.
- Docker Compose.
- PostgreSQL container.
- Environment variables.
- ESLint.
- Prettier.
- Vitest.
- Playwright.
- GitHub Actions.

Sử dụng các phiên bản ổn định và tương thích với nhau tại thời điểm triển khai.

Không thêm thư viện không cần thiết.

## 4. DESIGN SYSTEM

Thiết kế giao diện theo phong cách Modern EdTech SaaS.

Yêu cầu:

- Minimalist.
- Clean UI.
- Modern typography.
- Responsive.
- Mobile-first.
- Light Mode.
- Dark Mode.
- Accessibility.
- Animation mượt mà.
- Không lạm dụng gradient.
- Không sử dụng quá nhiều màu sắc.
- Không tạo giao diện mang cảm giác AI-generated template.

Màu sắc đề xuất:

- Primary: #16A34A.
- Secondary: #2563EB.
- Accent: #F59E0B.
- Error: #EF4444.
- Background Light: #F8FAFC.
- Background Dark: #0F172A.

Font chữ:

- Be Vietnam Pro hoặc Inter cho tiếng Việt.
- Noto Sans SC cho tiếng Trung.

Xây dựng Design Tokens thống nhất cho màu sắc, spacing, typography, border radius và shadow.

Tất cả các trang phải có loading state, empty state, error state và responsive layout.

## 5. USER ONBOARDING

Khi người dùng đăng ký lần đầu, hiển thị quy trình onboarding:

Bước 1: Chọn trình độ hiện tại.

- Chưa biết gì.
- HSK 1.
- HSK 2.
- HSK 3.
- HSK 4.

Bước 2: Chọn mục tiêu.

- Giao tiếp hằng ngày.
- Thi chứng chỉ HSK.
- Công việc.
- Du lịch.
- Học tập tại Trung Quốc.

Bước 3: Chọn thời gian học mỗi ngày.

- 15 phút.
- 30 phút.
- 45 phút.
- 60 phút.
- 90 phút.

Bước 4: Kiểm tra trình độ đầu vào nếu cần.

Bước 5: Tạo lộ trình học cá nhân hóa.

Lưu toàn bộ thông tin vào database.

## 6. APPLICATION LAYOUT

Desktop:

- Sidebar bên trái.
- Header phía trên.
- Main content ở giữa.
- Right sidebar cho thống kê hoặc lịch học khi phù hợp.

Mobile:

- Bottom navigation.
- Responsive header.
- Touch-friendly controls.

Menu chính:

- Tổng quan.
- Lộ trình học.
- Bài học.
- Từ vựng.
- Flashcard.
- Ngữ pháp.
- Luyện nghe.
- Luyện nói.
- Luyện đọc.
- Luyện viết.
- Gia sư AI.
- Thi thử HSK.
- Sổ tay lỗi sai.
- Thống kê.
- Cài đặt.

## 7. DASHBOARD MODULE

Dashboard phải hiển thị dữ liệu thực tế từ database:

- Lời chào người dùng.
- Trình độ HSK hiện tại.
- Bài học đang học.
- Nút tiếp tục học.
- Mục tiêu học hôm nay.
- Số phút đã học.
- Số từ vựng đã học.
- Số từ đã ghi nhớ.
- Số từ cần ôn tập.
- Daily streak.
- Tổng XP.
- Tiến độ từng kỹ năng.
- Biểu đồ hoạt động 7 ngày.
- Lịch học dạng heatmap.
- Bài học được đề xuất.
- Thành tích gần đây.

Không hardcode số liệu thống kê.

## 8. LEARNING ROADMAP MODULE

Xây dựng lộ trình từ mất gốc đến HSK 4.

Hỗ trợ hệ thống HSK truyền thống:

- HSK 1: 150 từ tích lũy.
- HSK 2: 300 từ tích lũy.
- HSK 3: 600 từ tích lũy.
- HSK 4: 1.200 từ tích lũy.

Thiết kế dữ liệu có trường curriculumVersion để hỗ trợ các phiên bản HSK mới mà không cần thay đổi toàn bộ kiến trúc.

### Giai đoạn nền tảng

- Pinyin.
- Thanh mẫu.
- Vận mẫu.
- Thanh điệu.
- Biến điệu.
- Bộ thủ.
- Quy tắc viết chữ Hán.

### HSK 1

- Chào hỏi.
- Giới thiệu bản thân.
- Số đếm.
- Ngày tháng.
- Gia đình.
- Ăn uống.
- Mua sắm.

### HSK 2

- Sinh hoạt hằng ngày.
- Hỏi đường.
- Phương tiện.
- Sở thích.
- Thời tiết.
- Miêu tả người và sự vật.

### HSK 3

- Công việc.
- Du lịch.
- Cảm xúc.
- Kể chuyện.
- Diễn đạt suy nghĩ.
- Đọc hiểu đoạn văn.

### HSK 4

- Giao tiếp nâng cao.
- Môi trường công sở.
- Diễn đạt quan điểm.
- Từ đồng nghĩa.
- Ngữ pháp nâng cao.
- Đọc hiểu.
- Luyện thi.

Hiển thị lộ trình dạng learning path.

Mỗi bài học có trạng thái:

- Locked.
- Available.
- In Progress.
- Completed.
- Mastered.

Cho phép mở khóa dựa trên kết quả học tập.

## 9. LESSON ENGINE

Mỗi bài học gồm nhiều bước tương tác.

Các loại lesson step:

- Introduction.
- Vocabulary.
- Grammar.
- Dialogue.
- Listening.
- Speaking.
- Reading.
- Writing.
- Quiz.
- Summary.

Mỗi buổi học mặc định:

- Ôn tập kiến thức cũ.
- Học từ mới.
- Học ngữ pháp.
- Luyện hội thoại.
- Luyện tập.
- Kiểm tra cuối bài.

Cho phép lưu tiến độ từng bước.

Nếu người dùng thoát giữa chừng, lần sau phải tiếp tục đúng vị trí đang học.

Không hiển thị đáp án trước khi người dùng trả lời.

## 10. VOCABULARY MODULE

Mỗi từ vựng có các trường:

- ID.
- Simplified Chinese.
- Traditional Chinese.
- Pinyin.
- Âm Hán Việt.
- Nghĩa tiếng Việt.
- Part of speech.
- HSK level.
- Curriculum version.
- Radical.
- Stroke count.
- Audio URL.
- Example sentences.
- Synonyms.
- Antonyms.
- Usage notes.
- Common mistakes.
- Tags.

Ví dụ:

Chinese: 学习

Pinyin: xuéxí

Hán Việt: Học tập

Vietnamese: Học, học tập

Part of speech: Verb

Example: 我学习汉语。

Example Pinyin: Wǒ xuéxí Hànyǔ.

Translation: Tôi học tiếng Trung.

Chức năng:

- Tìm kiếm theo chữ Hán.
- Tìm kiếm theo Pinyin.
- Tìm kiếm theo tiếng Việt.
- Lọc theo HSK.
- Lọc theo chủ đề.
- Phát âm.
- Điều chỉnh tốc độ phát âm.
- Đánh dấu yêu thích.
- Thêm vào danh sách ôn tập.
- Hiển thị thứ tự nét viết.
- Theo dõi mức độ ghi nhớ.

## 11. FLASHCARD MODULE

Xây dựng hệ thống flashcard tương tác.

Hỗ trợ các chế độ:

- Chinese → Vietnamese.
- Vietnamese → Chinese.
- Chinese → Pinyin.
- Audio → Chinese.
- Audio → Vietnamese.

Hiển thị hiệu ứng lật thẻ.

Các nút đánh giá:

- Again.
- Hard.
- Good.
- Easy.

Áp dụng thuật toán FSRS hoặc SM-2 có triển khai và kiểm thử rõ ràng.

Lưu:

- Review history.
- Review count.
- Correct count.
- Incorrect count.
- Difficulty.
- Stability nếu dùng FSRS.
- Next review date.
- Last review date.

Ưu tiên những từ đến hạn ôn tập và những từ thường xuyên trả lời sai.

Không reset lịch ôn tập khi tải lại trang.

## 12. GRAMMAR MODULE

Mỗi bài ngữ pháp gồm:

- Tên cấu trúc.
- Công thức.
- Giải thích tiếng Việt.
- Cách sử dụng.
- Ví dụ tiếng Trung.
- Pinyin.
- Bản dịch.
- So sánh với tiếng Việt.
- Lỗi thường gặp.
- Bài tập vận dụng.

Hỗ trợ tìm kiếm và lọc theo cấp độ HSK.

## 13. LISTENING MODULE

Các dạng bài:

- Nghe và chọn đáp án.
- Nghe và chọn hình ảnh.
- Nghe và điền từ.
- Nghe và viết lại câu.
- Nghe đoạn hội thoại.
- Nghe hiểu đoạn văn.

Tính năng:

- Play/Pause.
- Replay.
- Tốc độ 0.5x, 0.75x, 1x, 1.25x nếu audio engine hỗ trợ.
- Ẩn transcript trước khi trả lời.
- Hiển thị transcript sau khi hoàn thành.
- Chấm điểm.
- Lưu lịch sử.

## 14. SPEAKING MODULE

Tính năng:

- Thu âm giọng nói.
- Nghe câu mẫu.
- Shadowing.
- Luyện thanh điệu.
- Luyện Pinyin.
- Đọc từ vựng.
- Đọc câu.
- Hội thoại theo tình huống.

Sử dụng Speech-to-Text để đối chiếu nội dung người dùng nói.

Nếu không có dịch vụ đánh giá phát âm chuyên dụng, chỉ hiển thị mức độ khớp nội dung nhận dạng.

Không giả lập điểm phát âm, điểm thanh điệu hoặc độ chính xác ngữ âm khi chưa có dữ liệu đáng tin cậy.

Xử lý trường hợp trình duyệt không hỗ trợ microphone hoặc Speech API.

## 15. READING MODULE

Cung cấp bài đọc theo cấp độ HSK.

Cho phép:

- Bật/tắt Pinyin.
- Bật/tắt bản dịch.
- Click vào chữ Hán để xem nghĩa.
- Nghe toàn bộ đoạn văn.
- Lưu từ mới.
- Trả lời câu hỏi đọc hiểu.

Tăng dần độ khó theo trình độ.

## 16. WRITING MODULE

Tích hợp Hanzi Writer.

Tính năng:

- Xem thứ tự nét viết.
- Animation từng nét.
- Luyện viết trên canvas.
- Hiển thị lưới ô vuông.
- Gợi ý nét tiếp theo.
- Kiểm tra thứ tự nét.
- Viết lại chữ sai.
- Luyện đặt câu.
- Dịch tiếng Việt sang tiếng Trung.

Lưu kết quả luyện tập.

## 17. AI TUTOR MODULE

Xây dựng gia sư AI cá nhân hóa.

Giao diện chat hỗ trợ streaming.

Các chế độ:

- Học cùng AI.
- Giải thích từ vựng.
- Giải thích ngữ pháp.
- Luyện hội thoại.
- Sửa câu sai.
- Tạo bài tập.
- Ôn tập kiến thức.
- Luyện phỏng vấn.
- Luyện giao tiếp công việc.
- Luyện thi HSK.

AI phải nhận được context phù hợp:

- Trình độ hiện tại.
- Mục tiêu học.
- Từ vựng đã học.
- Ngữ pháp đã học.
- Những lỗi thường mắc.
- Kết quả bài kiểm tra.
- Nội dung bài học hiện tại.

### AI System Prompt

Bạn là gia sư tiếng Trung chuyên dạy người Việt Nam từ mất gốc đến HSK 4.

Luôn giải thích bằng tiếng Việt phù hợp với trình độ người học.

Khi đưa ra câu tiếng Trung, cung cấp chữ Hán, Pinyin và nghĩa tiếng Việt khi phù hợp.

Ưu tiên sử dụng từ vựng người dùng đã học.

Khi người dùng trả lời sai:

1. Chỉ ra lỗi.
2. Giải thích nguyên nhân.
3. Đưa ra câu đúng.
4. Cung cấp Pinyin.
5. Đưa ra cách nói tự nhiên.
6. Yêu cầu người dùng thực hành lại.

Không đưa đáp án trước khi người dùng hoàn thành bài tập.

Không bịa đặt kiến thức ngôn ngữ, nguồn gốc chữ Hán hoặc kết quả đánh giá.

Hỏi từng câu một khi luyện hội thoại.

Tăng dần độ khó dựa trên kết quả thực tế.

### AI Security

- API key chỉ được lưu server-side.
- Không expose API key ra frontend.
- Giới hạn input length.
- Rate limiting theo user.
- Giới hạn token usage.
- Validate structured output.
- Xử lý prompt injection.
- Không cho phép AI truy cập dữ liệu người dùng khác.
- Không thực thi code hoặc SQL do AI tạo ra một cách tùy ý.

## 18. EXERCISE ENGINE

Xây dựng hệ thống bài tập có thể tái sử dụng.

Question types:

- Multiple Choice.
- Multiple Select.
- Fill in the Blank.
- Sentence Ordering.
- Matching.
- Translation.
- Listening.
- Speaking.
- Handwriting.
- Reading Comprehension.
- Error Correction.

Mỗi câu hỏi có:

- Question.
- Question type.
- Options.
- Correct answer.
- Accepted alternatives.
- Explanation.
- Difficulty.
- HSK level.
- Related vocabulary.
- Related grammar.
- Score.

Backend phải chịu trách nhiệm chấm các câu hỏi có đáp án cố định.

AI có thể hỗ trợ đánh giá câu trả lời mở, nhưng phải có rubric rõ ràng.

## 19. HSK MOCK EXAM

Xây dựng module thi thử HSK 1–4.

Tính năng:

- Chọn cấp độ.
- Chọn phiên bản kỳ thi.
- Chọn đề thi.
- Countdown timer.
- Listening section.
- Reading section.
- Writing section nếu cấp độ yêu cầu.
- Question navigation.
- Đánh dấu câu cần xem lại.
- Auto-save.
- Auto-submit khi hết giờ.
- Kết quả từng kỹ năng.
- Giải thích đáp án.
- Phân tích điểm yếu.
- Lịch sử thi.

Cấu trúc đề, thời gian và cách tính điểm phải được cấu hình theo từng phiên bản kỳ thi.

Không tự nhận đề thi do AI tạo là đề thi HSK chính thức.

## 20. MISTAKE NOTEBOOK

Tự động lưu các lỗi sai khi học.

Phân loại:

- Vocabulary.
- Grammar.
- Pinyin.
- Listening.
- Speaking.
- Writing.
- Translation.

Mỗi lỗi có:

- Câu hỏi.
- Câu trả lời của người dùng.
- Đáp án đúng.
- Giải thích.
- Số lần mắc lỗi.
- Ngày mắc lỗi gần nhất.
- Trạng thái đã khắc phục.

Cho phép tạo bài ôn tập chỉ từ những lỗi sai.

## 21. GAMIFICATION

Xây dựng hệ thống tạo động lực học tập:

- XP.
- Daily streak.
- Daily goals.
- Weekly goals.
- Achievements.
- Badges.
- Level progression.
- Learning calendar.
- Daily challenges.

XP phải được tính từ hoạt động học thực tế.

Ngăn việc nhận XP nhiều lần bằng cách submit trùng lặp.

Không thiết kế cơ chế gây nghiện hoặc trừng phạt người dùng quá mức khi bỏ lỡ ngày học.

## 22. LEARNING ANALYTICS

Thống kê:

- Tổng thời gian học.
- Thời gian học theo ngày.
- Thời gian học theo tuần.
- Thời gian học theo tháng.
- Từ vựng đã học.
- Từ vựng đã ghi nhớ.
- Tỷ lệ trả lời đúng.
- Tiến độ HSK.
- Kỹ năng mạnh.
- Kỹ năng yếu.
- Lịch sử kiểm tra.
- Lịch sử ôn tập.
- Số ngày học liên tục.

Sử dụng biểu đồ trực quan.

Tính toán dựa trên dữ liệu thật.

Phân biệt rõ từ đã tiếp xúc, từ đang học và từ đã ghi nhớ.

## 23. DATABASE DESIGN

Thiết kế Prisma schema đầy đủ.

Các entity chính:

- User.
- Account.
- Session.
- UserProfile.
- UserPreference.
- Curriculum.
- HSKLevel.
- Unit.
- Lesson.
- LessonStep.
- Vocabulary.
- VocabularyExample.
- Grammar.
- Dialogue.
- Exercise.
- ExerciseOption.
- UserLessonProgress.
- UserVocabularyProgress.
- UserGrammarProgress.
- Flashcard.
- FlashcardReview.
- StudySession.
- UserAnswer.
- Mistake.
- Exam.
- ExamSection.
- ExamQuestion.
- ExamAttempt.
- ExamAnswer.
- AIConversation.
- AIMessage.
- AIUsage.
- Achievement.
- UserAchievement.
- DailyGoal.
- UserActivity.
- UserStreak.
- Notification.

Yêu cầu:

- Foreign keys.
- Unique constraints.
- Indexes.
- Timestamps.
- Cascade rules phù hợp.
- Transaction cho nghiệp vụ quan trọng.
- Data isolation theo userId.
- Không lưu mật khẩu dạng plaintext.
- Migration rõ ràng.

## 24. ADMIN DASHBOARD

Phân quyền:

- USER.
- ADMIN.

Admin có thể:

- Quản lý người dùng.
- Quản lý giáo trình.
- Quản lý cấp độ HSK.
- Quản lý từ vựng.
- Quản lý ngữ pháp.
- Quản lý bài học.
- Quản lý câu hỏi.
- Quản lý đề thi.
- Import dữ liệu CSV hoặc JSON.
- Export dữ liệu.
- Kiểm duyệt nội dung AI tạo.
- Xem thống kê hệ thống.
- Theo dõi AI usage.

Nội dung học có trạng thái Draft, Published và Archived.

Kiểm tra quyền truy cập ở backend, không chỉ ẩn nút trên frontend.

## 25. SEED DATA

Tạo seed data có chất lượng để kiểm thử toàn bộ luồng học tập.

Bao gồm:

- 4 cấp độ HSK.
- Giai đoạn Pinyin nền tảng.
- Một số unit và bài học hoàn chỉnh.
- Từ vựng mẫu có Pinyin chính xác.
- Bài ngữ pháp.
- Hội thoại.
- Flashcard.
- Bài tập.
- Đề thi mẫu.
- Thành tích.

Không tạo hàng nghìn bản ghi giả chỉ để đủ số lượng.

Tách dữ liệu giáo trình khỏi source code.

Hỗ trợ import bộ từ vựng đầy đủ từ nguồn hợp pháp, có thông tin phiên bản và giấy phép sử dụng.

Không đánh dấu giáo trình hoàn chỉnh khi dữ liệu mới chỉ là mẫu.

## 26. PROJECT STRUCTURE

Tổ chức source code theo feature-based architecture.

src/
  app/
  components/
    ui/
    layout/
    shared/
  features/
    auth/
    onboarding/
    dashboard/
    curriculum/
    lessons/
    vocabulary/
    flashcards/
    grammar/
    listening/
    speaking/
    reading/
    writing/
    exercises/
    exams/
    ai-tutor/
    mistakes/
    analytics/
    gamification/
    admin/
  lib/
  hooks/
  services/
  repositories/
  providers/
  types/
  config/
  utils/

prisma/
  schema.prisma
  migrations/
  seed.ts

tests/
  unit/
  integration/
  e2e/

docs/
  PRD.md
  ARCHITECTURE.md
  DATABASE.md
  API.md
  ROADMAP.md
  PROGRESS.md

Điều chỉnh cấu trúc nếu repository hiện tại đã có convention phù hợp.

## 27. SECURITY AND PERFORMANCE

- Authentication.
- Authorization.
- Input validation.
- XSS prevention.
- CSRF protection khi cần.
- Secure cookies.
- Rate limiting.
- Error handling.
- Database indexing.
- Pagination.
- Lazy loading.
- Caching phù hợp.
- Audio caching.
- Image optimization.
- Accessible components.
- Không log API key hoặc dữ liệu nhạy cảm.
- Cho phép người dùng export và xóa dữ liệu cá nhân.
- Xin quyền microphone trước khi thu âm.
- Không lưu bản ghi âm mặc định nếu không cần thiết.

## 28. TESTING

Viết unit test cho:

- Spaced Repetition.
- XP calculation.
- Streak calculation.
- Exam scoring.
- Lesson progression.
- Input validation.

Viết integration test cho:

- Authentication.
- Authorization.
- Vocabulary API.
- Lesson progress.
- Flashcard review.
- Exam submission.
- AI rate limiting.

Viết E2E test cho:

- Đăng ký.
- Đăng nhập.
- Onboarding.
- Hoàn thành bài học.
- Ôn tập flashcard.
- Làm bài kiểm tra.
- Lưu và tiếp tục tiến độ.

Không tuyên bố test pass nếu chưa thực sự chạy test.

## 29. IMPLEMENTATION PHASES

Phase 0: Planning

- Kiểm tra repository hiện tại.
- Phân tích yêu cầu.
- Tạo PRD.
- Tạo Architecture Document.
- Thiết kế database.
- Tạo implementation roadmap.

Phase 1: Foundation

- Khởi tạo project.
- Cấu hình dependencies.
- Database.
- Authentication.
- Design system.
- Application layout.
- Docker.
- Environment configuration.

Phase 2: Core Learning

- Onboarding.
- Dashboard.
- HSK roadmap.
- Vocabulary.
- Grammar.
- Lesson engine.
- Progress tracking.

Phase 3: Practice

- Flashcard.
- Spaced Repetition.
- Exercise engine.
- Mistake notebook.
- Reading.
- Writing.

Phase 4: Audio

- Listening.
- Text-to-Speech.
- Speech-to-Text.
- Speaking practice.
- Microphone permissions.

Phase 5: AI Tutor

- AI provider.
- Chat streaming.
- Context personalization.
- AI-generated exercises.
- Usage tracking.
- Rate limiting.

Phase 6: Assessment

- HSK mock exams.
- Exam scoring.
- Analytics.
- Gamification.

Phase 7: Administration

- Admin dashboard.
- Content management.
- Import/export.
- Content review.

Phase 8: Production Readiness

- Security audit.
- Performance optimization.
- Accessibility.
- Responsive testing.
- Unit tests.
- Integration tests.
- E2E tests.
- Deployment documentation.

## 30. DEVELOPMENT RULES

Các quy tắc bắt buộc:

1. Không chỉ tạo UI mockup.
2. Không tạo button không hoạt động.
3. Không hardcode dữ liệu thống kê người dùng.
4. Không sử dụng mock API trong production.
5. Không để TODO cho chức năng cốt lõi của phase đã hoàn thành.
6. Không sử dụng any trong TypeScript nếu không có lý do chính đáng.
7. Không để lỗi TypeScript.
8. Không để lỗi ESLint nghiêm trọng.
9. Không duplicate business logic.
10. Tách UI và business logic.
11. Ưu tiên reusable components.
12. Không expose secrets.
13. Không tự ý xóa code hiện có.
14. Không tự ý reset database có dữ liệu thật.
15. Không cài dependencies không cần thiết.
16. Không thay đổi kiến trúc lớn khi chưa đánh giá ảnh hưởng.
17. Không giả lập kết quả AI, phát âm hoặc kiểm thử.
18. Chỉ đánh dấu chức năng hoàn thành khi đã triển khai và xác minh.

Sau mỗi phase:

- Chạy lint.
- Chạy typecheck.
- Chạy test phù hợp.
- Chạy build.
- Sửa lỗi phát hiện được.
- Cập nhật docs/PROGRESS.md.
- Ghi rõ chức năng đã hoàn thành.
- Ghi rõ blocker và chức năng chưa hoàn thành.

## 31. ACCEPTANCE CRITERIA

Ứng dụng được coi là MVP hoàn chỉnh khi người dùng có thể:

- Đăng ký và đăng nhập.
- Chọn mục tiêu học.
- Xem lộ trình HSK.
- Học một bài hoàn chỉnh.
- Nghe phát âm từ vựng.
- Làm bài tập.
- Ôn tập flashcard.
- Xem lỗi sai.
- Theo dõi tiến độ.
- Thoát và tiếp tục bài học.
- Sử dụng gia sư AI khi đã cấu hình API key.
- Làm bài kiểm tra mẫu.
- Sử dụng trên desktop và mobile.

Dữ liệu phải được lưu thực tế vào PostgreSQL.

Ứng dụng phải chạy được theo hướng dẫn trong README.

## 32. EXECUTION INSTRUCTIONS

Bắt đầu bằng việc kiểm tra repository và môi trường hiện tại.

Nếu repository trống:

- Khởi tạo project.
- Tạo các tài liệu kiến trúc.
- Thiết lập database.
- Triển khai lần lượt các phase.

Nếu repository đã có source code:

- Đọc và phân tích code hiện tại.
- Tận dụng các thành phần có sẵn.
- Không ghi đè hoặc phá vỡ chức năng đang hoạt động.

Hãy chủ động thực hiện các công việc lập trình an toàn trong phạm vi dự án.

Chỉ hỏi tôi khi:

- Thiếu API key hoặc credentials.
- Có quyết định nghiệp vụ quan trọng không thể suy ra.
- Có nguy cơ mất dữ liệu.
- Cần thực hiện thao tác phát sinh chi phí.
- Có thay đổi kiến trúc lớn ảnh hưởng đến toàn bộ hệ thống.

Không dừng lại ở việc mô tả kế hoạch.

Sau khi lập kế hoạch, hãy bắt đầu triển khai Phase 1 và tiếp tục theo thứ tự ưu tiên.

Nếu không thể hoàn thành trong một phiên làm việc, lưu đầy đủ tiến độ vào docs/PROGRESS.md để phiên tiếp theo có thể tiếp tục chính xác.

Bắt đầu thực hiện ngay.