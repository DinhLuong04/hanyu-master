import "dotenv/config";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { expect, test } from "@playwright/test";

test("listening practice handles missing voices and checks answers", async ({ page, request }) => {
  test.setTimeout(60_000);
  const email = `listening-${randomUUID()}@example.test`;
  const password = randomBytes(18).toString("hex");
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const response = await request.post("/api/auth/register", { data: { name: "Test learner", email, password } });
    expect(response.status()).toBe(201);
    const words = await db.query<{ simplified: string }>('SELECT v.simplified FROM "Vocabulary" v JOIN "Curriculum" c ON c.id = v."curriculumId" WHERE c.status = $1 ORDER BY v.simplified ASC LIMIT 1', ["PUBLISHED"]);
    expect(words.rows.length).toBe(1);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Mật khẩu").fill(password);
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page).toHaveURL(/\/app$/);
    await page.goto("/app/listening");
    await expect(page.getByRole("heading", { name: "Luyện nghe" })).toBeVisible();
    await page.evaluate(() => Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [] }, configurable: true }));
    await page.getByRole("button", { name: "Nghe phát âm" }).first().click();
    await expect(page.getByText(/Chưa tìm thấy giọng đọc tiếng Trung/)).toBeVisible();

    await page.evaluate(() => {
      Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class { constructor(public text: string) {} }, configurable: true });
      Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [{ lang: "zh-CN" }], cancel: () => {}, speak: (value: { text: string }) => { document.documentElement.dataset.testSpoken = value.text; } }, configurable: true });
    });
    await page.getByRole("button", { name: "Nghe phát âm" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-test-spoken", words.rows[0].simplified);
    await page.getByLabel("Chữ Hán bạn nghe được").fill("错误答案");
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await expect(page.getByText(/Chưa đúng/)).toBeVisible();
    await page.getByRole("button", { name: "Xem đáp án" }).click();
    await expect(page.getByText(/Lượt này không tính đúng/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Kiểm tra", exact: true })).toBeDisabled();
    await page.getByRole("button", { name: "Luyện lại từ này" }).click();
    await page.getByLabel("Chữ Hán bạn nghe được").fill(words.rows[0].simplified);
    await page.getByRole("button", { name: "Kiểm tra", exact: true }).click();
    await expect(page.getByText(/Chính xác!/)).toBeVisible();
    const sentence = page.getByRole("region", { name: "Nghe và viết lại câu" });
    await sentence.getByRole("button", { name: "Nghe phát âm" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-test-spoken", "老师，你好！");
    await sentence.getByLabel("Viết câu bạn nghe được").fill("错误");
    await sentence.getByRole("button", { name: "Kiểm tra câu" }).click();
    await expect(sentence.getByText(/Chưa đúng/)).toBeVisible();
    await sentence.getByRole("button", { name: "Xem câu mẫu" }).click();
    await expect(sentence.getByText(/Lǎoshī, nǐ hǎo/)).toBeVisible();
    await sentence.getByRole("button", { name: "Luyện lại câu này" }).click();
    await sentence.getByLabel("Viết câu bạn nghe được").fill("老师你好");
    await sentence.getByRole("button", { name: "Kiểm tra câu" }).click();
    await expect(sentence.getByText(/Chính xác!/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    const ids = ["login", "register"].map((purpose) => createHmac("sha256", process.env.AUTH_SECRET!).update(`${purpose}:${email}`).digest("hex"));
    await db.query('DELETE FROM "AuthThrottle" WHERE id = ANY($1::text[])', [ids]);
    await db.query('DELETE FROM "User" WHERE email = $1', [email]);
    await db.end();
  }
});
