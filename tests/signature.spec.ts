import { expect, test } from "@playwright/test";

test("the mobile entrance resolves without blocking the homepage and plays once per tab session", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const artwork = page.locator(".entrance-art");
  await expect(artwork).toHaveAttribute("data-entrance", "playing");
  await expect(artwork.locator(".entrance-echo")).toBeHidden();
  await page.getByRole("link", { name: "בואו נעשה לכם קל" }).first().click({ trial: true });
  await expect(artwork).not.toHaveAttribute("data-entrance", "playing");
  await page.reload();
  await expect(artwork.locator(".entrance-film")).toBeHidden();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("flowkal-entrance-seen"))).toBe("1");
  await expect(artwork).not.toHaveAttribute("data-entrance", "playing");
});

test("all employee scenarios can be selected with reduced motion and honor the approval gates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".entrance-film")).toBeHidden();
  const employee = page.getByRole("region", { name: "עובד חדש בעסק. רק בלי עוד שולחן במשרד." });
  const tabs = employee.getByRole("tab");
  const approval = employee.getByRole("button", { name: "אישור להמשך ההדגמה" });
  await expect(tabs).toHaveCount(6);
  await tabs.first().press("End");
  await expect(tabs.last()).toBeFocused();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  await tabs.last().press("ArrowLeft");
  await expect(tabs.first()).toBeFocused();

  for (const [position, requiresApproval] of [false, true, false, true, true, true].entries()) {
    await tabs.nth(position).click();
    await expect(employee.getByRole("tabpanel").getByRole("listitem")).toHaveCount(4);
    if (requiresApproval) {
      await expect(employee.getByRole("status")).toHaveText("ההדגמה ממתינה לאישור אנושי");
      await approval.click();
      await expect(employee.getByRole("status")).toBeFocused();
    }
    await expect(employee.getByRole("status")).toHaveText("ההדגמה הושלמה");
    await expect(approval).toHaveCount(0);
  }
  await expect(employee.getByRole("link", { name: "גם אני רוצה עובד דיגיטלי בעסק" })).toHaveAttribute("href", "/contact");
});

test("animated invoice demo pauses before issuing, then can be restarted", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const employee = page.locator("#digital-employee");
  await employee.getByRole("tab", { name: "הפקת חשבוניות" }).click();
  await expect(employee.getByRole("status")).toHaveText("ההדגמה מתקדמת");
  const gate = employee.getByRole("button", { name: "אישור להמשך ההדגמה" });
  await expect(gate).toBeVisible();
  await expect(employee.locator('[aria-current="step"]')).toContainText("הפרטים נבדקים לפני ההפקה");
  await expect(employee.getByText("החשבונית הופקה ונשמרה")).toHaveCount(0);
  await gate.click();
  await expect(employee.getByRole("status")).toHaveText("ההדגמה הושלמה");
  await expect(employee.locator('[aria-current="step"]')).toContainText("החשבונית הופקה ונשמרה");
  await employee.getByRole("button", { name: "התחלה מחדש" }).click();
  await expect(employee.getByRole("status")).toHaveText("ההדגמה מתקדמת");
});
