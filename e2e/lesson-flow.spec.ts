import "dotenv/config";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import pg from "pg";
import { expect, test } from "@playwright/test";

test("learner onboarding and lesson progress persist across reloads", async ({ page, request, browser }) => {
  test.setTimeout(90_000);
  const email = `e2e-${randomUUID()}@example.test`;
  const otherEmail = `e2e-${randomUUID()}@example.test`;
  const conversationId = `c${randomUUID().replaceAll("-", "")}`;
  const password = randomBytes(18).toString("hex");
  const changedPassword = randomBytes(18).toString("hex");
  const legacyPassword = randomBytes(40).toString("hex");
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const anonymous = await request.post("/api/lessons/chao-hoi-co-ban/progress", { data: { step: 0 } });
    expect(anonymous.status()).toBe(401);

    const oversizedPassword = await request.post("/api/auth/register", {
      data: { name: "Test learner", email, password: "\u6c49".repeat(25) },
    });
    expect(oversizedPassword.status()).toBe(400);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/register");
    await page.getByLabel("Tên hiển thị").fill("Người học kiểm thử");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Mật khẩu").fill(password);
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();
    await expect(page).toHaveURL(/\/app$/);
    await page.getByRole("link", { name: "Thiết lập mục tiêu học" }).click();
    await page.getByRole("radio", { name: /HSK 1/ }).locator("..").click();
    await page.getByRole("radio", { name: /Thi chứng chỉ HSK/ }).locator("..").click();
    await page.getByRole("radio", { name: /30 phút/ }).locator("..").click();
    await page.getByRole("button", { name: "Lưu mục tiêu học" }).click();
    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByText("30 phút")).toBeVisible();

    await page.getByRole("link", { name: /Lộ trình/ }).first().click();
    await expect(page).toHaveURL(/\/app\/roadmap$/);
    await page.locator("article").filter({ has: page.getByRole("heading", { name: "Lời chào đầu tiên" }) }).getByRole("link", { name: "Bắt đầu" }).click();
    await expect(page).toHaveURL(/\/app\/lessons\/chao-hoi-co-ban$/);
    await expect(page.getByText("Bước 1 / 4")).toBeVisible();
    const premature = await page.request.post("/api/lessons/chao-hoi-co-ban/progress", { data: { step: 3, answer: "你好" } });
    expect(premature.status()).toBe(409);
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(page.getByText("Bước 2 / 4")).toBeVisible();
    await expect(page.getByRole("button", { name: "Nghe phát âm" })).toBeVisible();
    await expect(page.getByLabel("Tốc độ phát âm")).toHaveValue("1");
    await page.evaluate(() => Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [] }, configurable: true }));
    await page.getByRole("button", { name: "Nghe phát âm" }).click();
    await expect(page.getByText(/Chưa tìm thấy giọng đọc tiếng Trung/)).toBeVisible();
    const duplicate = await page.request.post("/api/lessons/chao-hoi-co-ban/progress", { data: { step: 0 } });
    expect(duplicate.status()).toBe(409);
    await page.reload();
    await expect(page.getByText("Bước 2 / 4")).toBeVisible();
    await page.goto("/app");
    await expect(page.getByText("Đang học: Lời chào đầu tiên")).toBeVisible();
    await page.getByRole("link", { name: "Tiếp tục bài đang học" }).click();
    await expect(page.getByText("Bước 2 / 4")).toBeVisible();
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(page.getByText("Bước 3 / 4")).toBeVisible();
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(page.getByText("Bước 4 / 4")).toBeVisible();
    expect(await page.content()).not.toContain("correctAnswer");
    await page.getByRole("radio", { name: "谢谢" }).check();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByText("Chưa đúng. Hãy thử lại nhé.")).toBeVisible();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByText("Chưa đúng. Hãy thử lại nhé.")).toBeVisible();
    await page.goto("/app/mistakes");
    await expect(page.getByText("CẦN ÔN · 2 LẦN TRẢ LỜI SAI")).toBeVisible();
    await expect(page.getByText(/Câu trả lời gần nhất/)).toContainText("谢谢");
    await page.getByRole("link", { name: /Ôn các câu cần sửa/ }).click();
    await expect(page).toHaveURL(/\/app\/mistakes\/review$/);
    await page.getByRole("radio", { name: "谢谢" }).check();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByText("Chưa đúng. Hãy thử lại nhé.")).toBeVisible();
    await page.getByRole("radio", { name: "你好" }).check();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByText(/Chính xác! Đã đánh dấu câu này đã sửa\./)).toBeVisible();
    await page.getByRole("button", { name: "Câu tiếp theo" }).click();
    await expect(page.getByRole("heading", { name: "Đã ôn xong các câu trong lượt này!" })).toBeVisible();
    await page.goto("/app/lessons/chao-hoi-co-ban");
    await page.reload();
    await expect(page.getByText("Bước 4 / 4")).toBeVisible();
    await page.getByRole("radio", { name: "你好" }).check();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.goto("/app/mistakes");
    await expect(page.getByText("ĐÃ SỬA · 3 LẦN TRẢ LỜI SAI")).toBeVisible();
    await page.goto("/app/roadmap");
    await expect(page.getByText("Đã hoàn thành")).toBeVisible();
    await page.goto("/app");
    await expect(page.getByText("1 bài hoàn thành")).toBeVisible();

    await page.goto("/app/vocabulary?q=你好");
    const word = page.locator("article").filter({ has: page.getByRole("heading", { name: "你好" }) });
    await word.getByRole("button", { name: "Yêu thích" }).click();
    await expect(word.getByRole("button", { name: "Đã yêu thích" })).toBeVisible();
    await word.getByRole("button", { name: "Thêm vào ôn tập" }).click();
    await expect(word.getByRole("button", { name: "Đã thêm ôn tập" })).toBeVisible();
    await page.reload();
    await expect(word.getByRole("button", { name: "Đã yêu thích" })).toBeVisible();
    const storedCard = await db.query('SELECT p.id, p.revision FROM "UserVocabularyProgress" p JOIN "User" u ON u.id = p."userId" WHERE u.email = $1', [email]);
    expect(storedCard.rowCount).toBe(1);
    const card: { id: string; revision: number } = storedCard.rows[0];
    await page.goto("/app");
    await expect(page.getByText("1 từ", { exact: true })).toBeVisible();
    await expect(page.getByText("1 thẻ", { exact: true })).toBeVisible();
    await page.goto("/app/ai");
    await expect(page.getByText("Gia sư AI chưa được cấu hình. Vui lòng liên hệ người quản trị.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Gửi", exact: true })).toBeDisabled();
    const unavailable = await page.request.post("/api/ai-tutor", { data: { message: "Xin chào" } });
    expect(unavailable.status()).toBe(503);
    await db.query('INSERT INTO "AIConversation" (id, "userId", title, "createdAt", "updatedAt") SELECT $1, id, $2, now(), now() FROM "User" WHERE email = $3', [conversationId, "Riêng tư kiểm thử", email]);

    await page.goto("/app/speaking");
    await page.getByLabel("Chọn từ mẫu").selectOption({ label: "你好 · nǐ hǎo · Xin chào" });
    await page.evaluate(() => {
      Object.defineProperty(window, "SpeechRecognition", { value: undefined, configurable: true });
      Object.defineProperty(window, "webkitSpeechRecognition", { value: undefined, configurable: true });
    });
    await page.getByRole("button", { name: "Bắt đầu nói" }).click();
    await expect(page.getByText("Trình duyệt này chưa hỗ trợ nhận dạng giọng nói.")).toBeVisible();
    await page.evaluate(() => {
      class TestRecognition {
        onresult: ((event: { results: { transcript: string }[][] }) => void) | null = null;
        onend: (() => void) | null = null;
        start() { queueMicrotask(() => { this.onresult?.({ results: [[{ transcript: "你好" }]] }); this.onend?.(); }); }
        stop() { this.onend?.(); }
        abort() {}
      }
      Object.defineProperty(window, "SpeechRecognition", { value: TestRecognition, configurable: true });
    });
    await page.getByRole("button", { name: "Bắt đầu nói" }).click();
    await expect(page.getByText(/Trình duyệt nhận dạng:/)).toContainText("你好");
    await page.getByRole("button", { name: "Lưu kết quả" }).click();
    await expect(page.getByText("Đã lưu: chữ được nhận dạng khớp với từ mẫu.")).toBeVisible();
    await page.reload();
    await expect(page.getByText("你好: 你好 — Chữ nhận dạng khớp")).toBeVisible();

    await page.goto("/app/exams");
    await page.getByRole("button", { name: "Bắt đầu hoặc tiếp tục" }).click();
    await expect(page).toHaveURL(/\/app\/exams\/.+/);
    const examId = new URL(page.url()).pathname.split("/").at(-1)!;
    expect(await page.content()).not.toContain("correctAnswer");
    const starts = await Promise.all([page.request.post("/api/exams/kiem-tra-mau-hsk1/start"), page.request.post("/api/exams/kiem-tra-mau-hsk1/start")]);
    expect((await Promise.all(starts.map((response) => response.json()))).map((body) => body.id)).toEqual([examId, examId]);
    await page.getByRole("group", { name: "Câu 1" }).getByRole("radio", { name: "你好" }).check();
    await expect(page.getByText("Đã lưu câu trả lời.")).toBeVisible();
    await page.getByRole("group", { name: "Câu 2" }).getByRole("radio", { name: "Xin lỗi" }).check();
    await expect(page.getByText("Đã lưu câu trả lời.")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("group", { name: "Câu 1" }).getByRole("radio", { name: "你好" })).toBeChecked();
    await expect(page.getByRole("group", { name: "Câu 2" }).getByRole("radio", { name: "Xin lỗi" })).toBeChecked();

    const otherContext = await browser.newContext();
    try {
      const otherPage = await otherContext.newPage();
      await otherPage.goto("/register");
      await otherPage.getByLabel("Tên hiển thị").fill("Người học thứ hai");
      await otherPage.getByLabel("Email").fill(otherEmail);
      await otherPage.getByLabel("Mật khẩu").fill(password);
      await otherPage.getByRole("button", { name: "Tạo tài khoản" }).click();
      await expect(otherPage).toHaveURL(/\/app$/);
      await expect(otherPage.getByText("0 bài hoàn thành")).toBeVisible();
      await expect(otherPage.getByText("0 từ", { exact: true })).toBeVisible();
      await otherPage.goto("/app/lessons/chao-hoi-co-ban");
      await expect(otherPage.getByText("Bước 1 / 4")).toBeVisible();
      await otherPage.goto("/app/mistakes");
      await expect(otherPage.getByRole("heading", { name: "Chưa có lỗi sai nào" })).toBeVisible();
      await otherPage.goto(`/app/ai?c=${conversationId}`);
      await expect(otherPage.getByRole("heading", { name: "Trang này chưa có trong lộ trình." })).toBeVisible();
      await otherPage.goto("/app/speaking");
      await expect(otherPage.getByText("Chưa có kết quả được lưu.")).toBeVisible();
      const foreignReview = await otherPage.request.post(`/api/flashcards/${card.id}/review`, { data: { rating: "GOOD", revision: card.revision } });
      expect(foreignReview.status()).toBe(409);
      const foreignExam = await otherPage.request.post(`/api/exam-attempts/${examId}/submit`, { data: { automatic: false } });
      expect(foreignExam.status()).toBe(404);

      await db.query('UPDATE "User" SET "passwordReviewedAt" = NULL, "passwordHash" = $1 WHERE email = $2', [await hash(legacyPassword, 12), otherEmail]);
      await otherPage.goto("/app");
      await expect(otherPage.getByRole("heading", { name: "Hãy cập nhật mật khẩu" })).toBeVisible();
      const beforeChange = await otherContext.cookies();
      await otherPage.goto("/app/settings");
      await otherPage.getByLabel("Mật khẩu hiện tại để đổi").fill(legacyPassword);
      await otherPage.getByLabel("Mật khẩu mới").fill(changedPassword);
      await otherPage.getByRole("button", { name: "Đổi mật khẩu", exact: true }).click();
      await expect(otherPage).toHaveURL(/\/login$/);
      const oldSession = await browser.newContext();
      try {
        await oldSession.addCookies(beforeChange);
        expect((await oldSession.request.get("/api/account/export")).status()).toBe(401);
      } finally { await oldSession.close(); }
      await otherPage.getByLabel("Email").fill(otherEmail);
      await otherPage.getByLabel("Mật khẩu", { exact: true }).fill(changedPassword);
      await otherPage.getByRole("button", { name: "Đăng nhập", exact: true }).click();
      await expect(otherPage).toHaveURL(/\/app$/);
      await expect(otherPage.getByRole("heading", { name: "Hãy cập nhật mật khẩu" })).toHaveCount(0);

      for (let i = 0; i < 5; i++) {
        const wrongPassword = await otherPage.request.delete("/api/account", { data: { password: "wrong-password", confirmation: "XÓA TÀI KHOẢN" } });
        expect(wrongPassword.status()).toBe(401);
      }
      const locked = await otherPage.request.delete("/api/account", { data: { password: changedPassword, confirmation: "XÓA TÀI KHOẢN" } });
      expect(locked.status()).toBe(429);
      await db.query('UPDATE "AccountDeletionGuard" SET "lockedUntil" = now() - interval \'1 second\' WHERE "userId" = (SELECT id FROM "User" WHERE email = $1)', [otherEmail]);
      const oldCookies = await otherContext.cookies();
      await otherPage.goto("/app/settings");
      await otherPage.getByLabel("Mật khẩu hiện tại", { exact: true }).fill(changedPassword);
      await otherPage.getByLabel("Nhập XÓA TÀI KHOẢN để xác nhận").fill("XÓA TÀI KHOẢN");
      await otherPage.getByRole("button", { name: "Xóa tài khoản và dữ liệu" }).click();
      await expect(otherPage).toHaveURL(/\/$/);
      const staleContext = await browser.newContext();
      try {
        await staleContext.addCookies(oldCookies);
        expect((await staleContext.request.get("/api/account/export")).status()).toBe(401);
      } finally { await staleContext.close(); }
    } finally {
      await otherContext.close();
    }

    await page.getByRole("button", { name: "Nộp bài" }).click();
    await expect(page.getByRole("heading", { name: "33/100" })).toBeVisible();
    await expect(page.getByText("Chưa trả lời")).toBeVisible();
    const resubmit = await page.request.post(`/api/exam-attempts/${examId}/submit`, { data: { automatic: false } });
    expect(resubmit.status()).toBe(200);
    await page.goto("/app/exams");
    await page.getByRole("button", { name: "Bắt đầu hoặc tiếp tục" }).click();
    await expect(page).toHaveURL(/\/app\/exams\/.+/);
    const expiredId = new URL(page.url()).pathname.split("/").at(-1)!;
    expect(expiredId).not.toBe(examId);
    await db.query('UPDATE "ExamAttempt" SET "deadlineAt" = now() - interval \'1 second\' WHERE id = $1 AND "userId" = (SELECT id FROM "User" WHERE email = $2)', [expiredId, email]);
    await page.reload();
    await expect(page.getByRole("heading", { name: "0/100" })).toBeVisible();

    await page.goto("/app/flashcards");
    await expect(page.getByRole("heading", { name: "你好" })).toBeVisible();
    await page.getByRole("button", { name: "Xem nghĩa" }).click();
    await expect(page.getByText("Xin chào")).toBeVisible();
    await page.getByRole("button", { name: "Nhớ", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Không có thẻ đến hạn" })).toBeVisible();
    const duplicateReview = await page.request.post(`/api/flashcards/${card.id}/review`, { data: { rating: "GOOD", revision: card.revision } });
    expect(duplicateReview.status()).toBe(409);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Không có thẻ đến hạn" })).toBeVisible();
    await page.goto("/app");
    await expect(page.getByText("0 thẻ", { exact: true })).toBeVisible();
    const history = await db.query('SELECT "reviewCount", "nextReviewAt" FROM "UserVocabularyProgress" WHERE id = $1', [card.id]);
    expect(history.rows[0].reviewCount).toBe(1);
    expect(new Date(history.rows[0].nextReviewAt).getTime()).toBeGreaterThan(Date.now());
    const wordId = await db.query('SELECT "vocabularyId" FROM "UserVocabularyProgress" WHERE id = $1', [card.id]);
    const readd = await page.request.post(`/api/vocabulary/${wordId.rows[0].vocabularyId}`, { data: { action: "addReview" } });
    expect(readd.status()).toBe(200);
    const afterReadd = await db.query('SELECT "nextReviewAt" FROM "UserVocabularyProgress" WHERE id = $1', [card.id]);
    expect(new Date(afterReadd.rows[0].nextReviewAt).getTime()).toBe(new Date(history.rows[0].nextReviewAt).getTime());
    await page.goto("/app/settings");
    await expect(page.getByRole("link", { name: "Tải dữ liệu của tôi" })).toBeVisible();
    const exported = await page.request.get("/api/account/export");
    expect(exported.status()).toBe(200);
    expect(exported.headers()["cache-control"]).toBe("no-store");
    const accountData = await exported.json();
    expect(accountData.user.email).toBe(email);
    expect(accountData.lessons).toHaveLength(1);
    expect(accountData.vocabulary).toHaveLength(1);
    expect(accountData.exams).toHaveLength(2);
    expect(accountData.speaking).toHaveLength(1);
    const serialized = JSON.stringify(accountData);
    expect(serialized).not.toContain("passwordHash");
    expect(serialized).not.toContain("access_token");
    expect(serialized).not.toContain("refresh_token");
  } finally {
    await db.query('DELETE FROM "User" WHERE email = ANY($1::text[])', [[email, otherEmail]]);
    const throttleIds = [email, otherEmail].flatMap((address) => ["login", "register"].map((purpose) => createHmac("sha256", process.env.AUTH_SECRET!).update(`${purpose}:${address.toLowerCase()}`).digest("hex")));
    await db.query('DELETE FROM "AuthThrottle" WHERE id = ANY($1::text[])', [throttleIds]);
    await db.end();
  }
});
