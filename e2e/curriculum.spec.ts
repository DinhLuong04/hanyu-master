import "dotenv/config";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { expect, test } from "@playwright/test";

test("new HSK 1 lessons are usable and resume after reloading", async ({ page }) => {
  test.setTimeout(90_000);
  const email = `curriculum-${randomUUID()}@example.test`;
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

    await page.goto("/app/roadmap");
    const introduction = page.locator("article").filter({ has: page.getByRole("heading", { name: "Giới thiệu bản thân" }) });
    await introduction.getByRole("link", { name: "Bắt đầu" }).click();
    await expect(page).toHaveURL(/\/app\/lessons\/gioi-thieu-ban-than$/);
    await page.getByRole("button", { name: "Tiếp tục" }).click();
    await expect(page.getByText("Bước 2 / 6")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Bước 2 / 6")).toBeVisible();
    for (let step = 3; step <= 6; step++) {
      await page.getByRole("button", { name: "Tiếp tục" }).click();
      await expect(page.getByText(`Bước ${step} / 6`)).toBeVisible();
    }
    await page.getByRole("radio", { name: "你叫什么名字？" }).check();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Bạn đã hoàn thành!" })).toBeVisible();
    await page.goto("/app/vocabulary?q=学生");
    await expect(page.getByRole("heading", { name: "学生" })).toBeVisible();
  } finally {
    const ids = ["login", "register"].map((purpose) => createHmac("sha256", process.env.AUTH_SECRET!).update(`${purpose}:${email}`).digest("hex"));
    await db.query('DELETE FROM "User" WHERE email = $1', [email]);
    await db.query('DELETE FROM "AuthThrottle" WHERE id = ANY($1::text[])', [ids]);
    await db.end();
  }
});
