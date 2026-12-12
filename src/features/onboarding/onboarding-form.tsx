"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const levels = [
  ["BEGINNER", "Chưa biết gì", "Bắt đầu từ Pinyin và phát âm"],
  ["HSK1", "HSK 1", "Đã biết một số từ và mẫu câu cơ bản"],
  ["HSK2", "HSK 2", "Có thể giao tiếp trong tình huống quen thuộc"],
  ["HSK3", "HSK 3", "Đã có nền tảng đọc và diễn đạt"],
  ["HSK4", "HSK 4", "Muốn củng cố và học nâng cao"],
] as const;

const goals = [
  ["DAILY_CONVERSATION", "Giao tiếp hằng ngày"],
  ["HSK_EXAM", "Thi chứng chỉ HSK"],
  ["WORK", "Công việc"],
  ["TRAVEL", "Du lịch"],
  ["STUDY_IN_CHINA", "Học tập tại Trung Quốc"],
] as const;

const dailyTargets = [15, 30, 45, 60, 90];

type OnboardingValues = {
  currentLevel: (typeof levels)[number][0];
  goal: (typeof goals)[number][0];
  dailyStudyMinutes: number;
};

export function OnboardingForm({ initialValues }: { initialValues: OnboardingValues }) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setPending(true);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload: { message?: string } = await response.json();
      if (!response.ok) {
        setMessage(payload.message ?? "Chưa thể lưu lựa chọn. Vui lòng thử lại.");
        return;
      }
      router.replace("/app");
      router.refresh();
    } catch {
      setMessage("Chưa thể kết nối để lưu lựa chọn. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="onboarding-form" onSubmit={handleSubmit}>
      <fieldset className="onboarding-section">
        <legend>1. Bạn đang ở trình độ nào?</legend>
        <p>Chọn gần đúng nhất. Bạn có thể điều chỉnh sau.</p>
        <div className="level-options">
          {levels.map(([value, title, description]) => (
            <label className={`level-option ${values.currentLevel === value ? "is-selected" : ""}`} key={value}>
              <input type="radio" name="currentLevel" value={value} checked={values.currentLevel === value} onChange={() => setValues((current) => ({ ...current, currentLevel: value }))} />
              <span className="radio-indicator" aria-hidden="true" />
              <span><strong>{title}</strong><small>{description}</small></span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="onboarding-section">
        <legend>2. Mục tiêu chính của bạn là gì?</legend>
        <div className="goal-options">
          {goals.map(([value, title]) => (
            <label className={`goal-option ${values.goal === value ? "is-selected" : ""}`} key={value}>
              <input type="radio" name="goal" value={value} checked={values.goal === value} onChange={() => setValues((current) => ({ ...current, goal: value }))} />
              <span className="radio-indicator" aria-hidden="true" />{title}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="onboarding-section">
        <legend>3. Bạn muốn học bao lâu mỗi ngày?</legend>
        <p>Chọn mục tiêu có thể duy trì lâu dài.</p>
        <div className="time-options">
          {dailyTargets.map((minutes) => (
            <label className={`time-option ${values.dailyStudyMinutes === minutes ? "is-selected" : ""}`} key={minutes}>
              <input type="radio" name="dailyStudyMinutes" value={minutes} checked={values.dailyStudyMinutes === minutes} onChange={() => setValues((current) => ({ ...current, dailyStudyMinutes: minutes }))} />
              <strong>{minutes}</strong><span>phút</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="onboarding-submit">
        <p className="form-message" role="status" aria-live="polite">{message}</p>
        <Button type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu mục tiêu học"}</Button>
      </div>
    </form>
  );
}
