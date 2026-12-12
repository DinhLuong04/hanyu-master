import "dotenv/config";
import { randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { expect, test } from "@playwright/test";

test("learner onboarding and lesson progress persist across reloads", async ({ page, request, browser }) => {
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
    await page.reload();
    await expect(page.getByText("Bước 4 / 4")).toBeVisible();
    await page.getByRole("radio", { name: "你好" }).check();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.getByRole("link", { name: "Trở về lộ trình" }).click();
    await expect(page.getByText("Đã hoàn thành")).toBeVisible();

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
    } finally {
      await otherContext.close();
    }
  } finally {
    await db.query('DELETE FROM "User" WHERE email = ANY($1::text[])', [[email, otherEmail]]);
    await db.end();
  }
});
