import "dotenv/config";
import { randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { expect, test } from "@playwright/test";

test("learner onboarding and lesson progress persist across reloads", async ({ page, request, browser }) => {
  test.setTimeout(60_000);
  const email = `e2e-${randomUUID()}@example.test`;
  const otherEmail = `e2e-${randomUUID()}@example.test`;
  const password = randomBytes(18).toString("hex");
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const anonymous = await request.post("/api/lessons/chao-hoi-co-ban/progress", { data: { step: 0 } });
    expect(anonymous.status()).toBe(401);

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
    await page.getByRole("link", { name: "Bắt đầu" }).click();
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
    await page.goto("/app/lessons/chao-hoi-co-ban");
    await page.reload();
    await expect(page.getByText("Bước 4 / 4")).toBeVisible();
    await page.getByRole("radio", { name: "你好" }).check();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.goto("/app/mistakes");
    await expect(page.getByText("ĐÃ SỬA · 2 LẦN TRẢ LỜI SAI")).toBeVisible();
    await page.goto("/app/roadmap");
    await expect(page.getByText("Đã hoàn thành")).toBeVisible();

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

    const otherContext = await browser.newContext();
    try {
      const otherPage = await otherContext.newPage();
      await otherPage.goto("/register");
      await otherPage.getByLabel("Tên hiển thị").fill("Người học thứ hai");
      await otherPage.getByLabel("Email").fill(otherEmail);
      await otherPage.getByLabel("Mật khẩu").fill(password);
      await otherPage.getByRole("button", { name: "Tạo tài khoản" }).click();
      await expect(otherPage).toHaveURL(/\/app$/);
      await otherPage.goto("/app/lessons/chao-hoi-co-ban");
      await expect(otherPage.getByText("Bước 1 / 4")).toBeVisible();
      await otherPage.goto("/app/mistakes");
      await expect(otherPage.getByRole("heading", { name: "Chưa có lỗi sai nào" })).toBeVisible();
      const foreignReview = await otherPage.request.post(`/api/flashcards/${card.id}/review`, { data: { rating: "GOOD", revision: card.revision } });
      expect(foreignReview.status()).toBe(409);
    } finally {
      await otherContext.close();
    }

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
    const history = await db.query('SELECT "reviewCount", "nextReviewAt" FROM "UserVocabularyProgress" WHERE id = $1', [card.id]);
    expect(history.rows[0].reviewCount).toBe(1);
    expect(new Date(history.rows[0].nextReviewAt).getTime()).toBeGreaterThan(Date.now());
    const wordId = await db.query('SELECT "vocabularyId" FROM "UserVocabularyProgress" WHERE id = $1', [card.id]);
    const readd = await page.request.post(`/api/vocabulary/${wordId.rows[0].vocabularyId}`, { data: { action: "addReview" } });
    expect(readd.status()).toBe(200);
    const afterReadd = await db.query('SELECT "nextReviewAt" FROM "UserVocabularyProgress" WHERE id = $1', [card.id]);
    expect(new Date(afterReadd.rows[0].nextReviewAt).getTime()).toBe(new Date(history.rows[0].nextReviewAt).getTime());
  } finally {
    await db.query('DELETE FROM "User" WHERE email = ANY($1::text[])', [[email, otherEmail]]);
    await db.end();
  }
});
