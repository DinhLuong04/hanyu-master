import "dotenv/config";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { expect, test } from "@playwright/test";

test("learner orders and writes sample Chinese sentences", async ({ page }) => {
  test.setTimeout(60_000);
  const email = `writing-e2e-${randomUUID()}@example.test`;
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

    await page.goto("/app/writing");
    await expect(page.getByRole("heading", { name: "Luyện viết" })).toBeVisible();
    expect(await page.content()).not.toContain("我是学生");
    const pieces = page.getByLabel("Các phần của câu");
    await pieces.getByRole("button", { name: "学生" }).click();
    await pieces.getByRole("button", { name: "我" }).click();
    await pieces.getByRole("button", { name: "是" }).click();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Chưa khớp câu mẫu" })).toBeVisible();
    await page.getByRole("button", { name: "Xem câu mẫu" }).click();
    await expect(page.getByText(/lượt này không tính đúng/)).toBeVisible();
    await page.getByRole("button", { name: "Luyện lại" }).click();
    await pieces.getByRole("button", { name: "我" }).click();
    await pieces.getByRole("button", { name: "是" }).click();
    await pieces.getByRole("button", { name: "学生" }).click();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Chính xác!" })).toBeVisible();
    await page.getByRole("button", { name: "Bài tiếp theo" }).click();
    await page.getByLabel("Câu tiếng Trung của bạn").fill("你是老师");
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByText(/cách diễn đạt khác có thể vẫn đúng/)).toBeVisible();
    await page.getByLabel("Câu tiếng Trung của bạn").fill("我 是 老师。");
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Chính xác!" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await db.query('DELETE FROM "User" WHERE email = $1', [email]);
    const ids = ["login", "register"].map((purpose) => createHmac("sha256", process.env.AUTH_SECRET!).update(`${purpose}:${email}`).digest("hex"));
    await db.query('DELETE FROM "AuthThrottle" WHERE id = ANY($1::text[])', [ids]);
    await db.end();
  }
});
