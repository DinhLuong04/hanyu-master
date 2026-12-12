import "server-only";

const lessons = [
  {
    id: "cau-hoi-ma", level: "HSK 1", title: "Câu hỏi với 吗", formula: "Câu khẳng định + 吗？",
    description: "Thêm 吗 vào cuối câu trần thuật để hỏi câu trả lời có hoặc không. Trật tự các từ trong câu thường không đổi.",
    comparison: "Tiếng Việt thường dùng ‘có … không’; tiếng Trung đặt 吗 ở cuối câu.",
    example: { chinese: "你是学生吗？", pinyin: "Nǐ shì xuésheng ma?", meaning: "Bạn là học sinh phải không?" },
    commonMistake: "Không thêm 吗 vào câu đã dùng dạng lựa chọn như 是不是.",
    question: "Chọn từ đặt cuối câu ‘你是学生___？’ để tạo câu hỏi có/không.",
    choices: [{ id: "a", text: "吗" }, { id: "b", text: "的" }, { id: "c", text: "很" }],
    answer: "a", explanation: "吗 đặt cuối câu khẳng định để tạo câu hỏi có/không.",
  },
  {
    id: "phu-dinh-bu-shi", level: "HSK 1", title: "Phủ định với 不是", formula: "Chủ ngữ + 不是 + danh từ",
    description: "Đặt 不 trước 是 để phủ định một câu giới thiệu hoặc nhận diện bằng danh từ.",
    comparison: "Cấu trúc gần với ‘không phải là’ trong tiếng Việt.",
    example: { chinese: "我不是老师。", pinyin: "Wǒ bú shì lǎoshī.", meaning: "Tôi không phải là giáo viên." },
    commonMistake: "Không dùng 是 ngay trước tính từ khi chỉ muốn nói ‘rất + tính từ’, ví dụ 我很忙.",
    question: "Chọn câu có nghĩa ‘Tôi không phải là giáo viên’.",
    choices: [{ id: "a", text: "我是老师。" }, { id: "b", text: "我不是老师。" }, { id: "c", text: "我是学生。" }],
    answer: "b", explanation: "不是 nghĩa là ‘không phải là’; 老师 là giáo viên.",
  },
  {
    id: "so-huu-de", level: "HSK 1", title: "Sở hữu với 的", formula: "Người sở hữu + 的 + vật / người",
    description: "Dùng 的 để nối người sở hữu với vật hoặc người được nhắc đến.",
    comparison: "Thứ tự giống ‘của’ nhưng 的 đứng giữa hai cụm: 我的书 là ‘sách của tôi’.",
    example: { chinese: "这是我的书。", pinyin: "Zhè shì wǒ de shū.", meaning: "Đây là sách của tôi." },
    commonMistake: "Với một số quan hệ thân thuộc, 的 có thể được lược bỏ; người mới có thể dùng 我的书 cho vật sở hữu.",
    question: "Chọn từ điền vào ‘我___书’ để nói ‘sách của tôi’.",
    choices: [{ id: "a", text: "吗" }, { id: "b", text: "不" }, { id: "c", text: "的" }],
    answer: "c", explanation: "的 nối 我 với 书 để diễn đạt sự sở hữu.",
  },
] as const;

export function findGrammar(query: string) {
  const keyword = query.trim().toLocaleLowerCase("vi");
  return lessons.filter((lesson) => !keyword || [lesson.title, lesson.formula, lesson.description, lesson.example.chinese, lesson.example.pinyin, lesson.example.meaning].some((value) => value.toLocaleLowerCase("vi").includes(keyword))).map((lesson) => ({
    id: lesson.id, level: lesson.level, title: lesson.title, formula: lesson.formula, description: lesson.description,
    comparison: lesson.comparison, example: lesson.example, commonMistake: lesson.commonMistake,
    question: lesson.question, choices: lesson.choices,
  }));
}

export function checkGrammarAnswer(id: string, answer: string) {
  const lesson = lessons.find((item) => item.id === id);
  if (!lesson || !lesson.choices.some((choice) => choice.id === answer)) return null;
  return { correct: lesson.answer === answer, explanation: lesson.explanation };
}
