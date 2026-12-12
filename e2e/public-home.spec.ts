import { expect, test } from "@playwright/test";

test("public home describes the learning path and offers account entry points", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Từng nét chữ/i })).toBeVisible();
  await expect(page.getByText("TỪ VỰNG MẪU")).toBeVisible();
  await expect(page.getByRole("link", { name: /Tạo tài khoản miễn phí/i })).toHaveAttribute("href", "/register");
  await expect(page.getByRole("link", { name: "Đăng nhập" })).toHaveAttribute("href", "/login");
});
