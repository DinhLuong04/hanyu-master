import "dotenv/config";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { expect, test } from "@playwright/test";

test("learner reads, saves a word and completes the comprehension question", async ({ page }) => {
  test.setTimeout(90_000);
  const email = `reading-e2e-${randomUUID()}@example.test`;
  const password = randomBytes(18).toString("hex");
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/register");
    await page.getByLabel("Tên hiển thị").fill("Người học kiểm thử");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Mật khẩu").fill(password);
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();
    await expect(page).toHaveURL(/\/app$/);

    await page.goto("/app/reading");
    await expect(page.getByRole("heading", { name: "Một cuộc gặp ngắn" })).toBeVisible();
    expect(await page.content()).not.toContain("correctAnswer");
    await page.getByRole("button", { name: "Hiện Pinyin" }).click();
    await expect(page.getByText(/Xiǎo Míng: Nǐ hǎo/)).toBeVisible();
    await page.getByRole("button", { name: "Hiện bản dịch" }).click();
    await expect(page.getByText(/Tiểu Minh: Xin chào/)).toBeVisible();
    await page.getByRole("button", { name: "Xem nghĩa 你好" }).first().click();
    await expect(page.getByText("nǐ hǎo · Xin chào")).toBeVisible();
    await page.getByRole("button", { name: "Thêm vào ôn tập" }).click();
    await expect(page.getByRole("button", { name: "Đã thêm ôn tập" })).toBeVisible();
    await page.getByRole("radio", { name: "谢谢" }).check();
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await expect(page.getByText("Chưa đúng. Hãy đọc lại và thử tiếp nhé.")).toBeVisible();
    await page.getByRole("radio", { name: "你好" }).check();
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await expect(page.getByText("Chính xác! Bạn đã hoàn thành bài đọc.")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Đã hoàn thành · 2 lần trả lời")).toBeVisible();
    const exported = await (await page.request.get("/api/account/export")).json();
    expect(exported.reading).toMatchObject([{ passageSlug: "chao-hoi", attempts: 2 }]);

    await page.goto("/app/grammar");
    await page.getByLabel("Tìm cấu trúc, chữ Hán hoặc nghĩa tiếng Việt").fill("吗");
    await page.getByRole("button", { name: "Tìm kiếm" }).click();
    const question = page.locator("article").filter({ has: page.getByRole("heading", { name: "Câu hỏi với 吗" }) });
    await question.getByRole("radio", { name: "的", exact: true }).check();
    await question.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(question.getByText(/Chưa đúng/)).toBeVisible();
    await question.getByRole("radio", { name: "吗", exact: true }).check();
    await question.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(question.getByText(/Chính xác!/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await db.query('DELETE FROM "User" WHERE email = $1', [email]);
    const secret = process.env.AUTH_SECRET;
    if (secret) {
      const ids = ["login", "register"].map((purpose) => createHmac("sha256", secret).update(`${purpose}:${email}`).digest("hex"));
      await db.query('DELETE FROM "AuthThrottle" WHERE id = ANY($1::text[])', [ids]);
    }
    await db.end();
  }
});
