import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { configured } from "../playwright.config";

const paths = ["/", "/automation", "/ai", "/websites", "/solutions", "/playground", "/faq", "/contact"];

for (const width of [320, 390, 768, 1440]) {
  test("RTL, navigation, and visual review at " + width + "px", async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 960 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    for (const path of paths) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("html")).toHaveAttribute("lang", "he");
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, path).toBeLessThanOrEqual(width);
      if (["/", "/playground", "/contact"].includes(path)) {
        const file = testInfo.outputPath((path.slice(1) || "home") + "-" + width + ".png");
        await page.screenshot({ path: file, fullPage: true });
        await testInfo.attach("תצוגה " + path, { path: file, contentType: "image/png" });
      }
    }

    await page.getByRole("navigation", { name: "ניווט ראשי" }).getByText("שאלות נפוצות").click();
    await page.getByText("מהי אוטומציה עסקית?").click();
    await expect(page.locator("details[open]")).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test("manual handling, pause, comparison, reset, and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(await page.locator(".entrance-art > img").evaluate((image) => getComputedStyle(image).animationName)).toBe("none");
  await page.getByRole("link", { name: "גלו מה אפשרי" }).click();
  await page.getByRole("button", { name: "התחלת סימולציה" }).press("Enter");
  const firstLead = page.getByRole("button", { name: /אפשר לקבל הצעת מחיר/ });
  await expect(firstLead).toBeFocused();
  await firstLead.press("Enter");
  await page.getByRole("button", { name: "השהיה" }).click();
  await expect(page.getByText("מושהה", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "המשך" }).click();
  await page.getByRole("button", { name: "דילוג לסוף" }).click();
  await expect(page.getByRole("row", { name: "ידני 8 1 7" })).toBeVisible();
  await page.getByRole("button", { name: "תעשו לי סדר" }).click();
  await page.getByRole("button", { name: "דילוג לסוף" }).click();
  await expect(page.getByRole("row", { name: "אוטומטי 8 8 0" })).toBeVisible();
  await expect(page.getByRole("row", { name: "ידני 8 1 7" })).toBeVisible();
  await page.getByRole("button", { name: "איפוס", exact: true }).click();
  await expect(page.getByRole("button", { name: "התחלת סימולציה" })).toBeVisible();
});

test("live time and revenue results, optional ROI and explicit contact handoff", async ({ page }) => {
  await page.goto("/playground");
  const time = page.locator("#time");
  const revenue = page.locator("#revenue");
  await expect(time.locator(".calc-main strong")).toHaveText("45.1");
  const timeSlider = time.getByRole("slider", { name: "מחוון: שיעור הזמן שאפשר לפנות (%)" });
  await timeSlider.press("End");
  await expect(time.getByRole("spinbutton", { name: "שיעור הזמן שאפשר לפנות (%)" })).toHaveValue("100");
  await expect(time.locator(".calc-main strong")).toHaveText("69.3");
  await time.getByRole("button", { name: "חישוב עם עלויות והשקעה" }).click();
  await time.getByLabel("עלות חודשית (₪)").fill("100000");
  await expect(time.getByText("אין החזר בתרחיש")).toBeVisible();
  await time.getByRole("button", { name: "איפוס לערכי ההמחשה" }).click();
  await expect(time.locator(".calc-main strong")).toHaveText("45.1");
  await expect(revenue.locator(".calc-main strong")).toContainText("2,400");
  const recoverySlider = revenue.getByRole("slider", { name: "מחוון: שיעור הפניות שאפשר להחזיר לטיפול (%)" });
  await revenue.getByRole("spinbutton", { name: "שיעור הפניות שאפשר להחזיר לטיפול (%)" }).fill("40");
  await expect(recoverySlider).toHaveValue("40");
  await recoverySlider.press("End");
  await expect(revenue.locator(".calc-main strong")).toContainText("4,000");
  await revenue.getByRole("button", { name: "הוספת הסיכום לטופס" }).click();
  await expect(page.getByText(/פוטנציאל הכנסה משוער של.*4,000/)).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
  await page.getByRole("button", { name: "הסרת הסיכום" }).click();
  await expect(page.getByText(/פוטנציאל הכנסה משוער של/)).toHaveCount(0);
});

async function fillContact(page: Page) {
  await page.getByLabel("שם מלא").fill("שם לדוגמה");
  await page.getByLabel("טלפון או אימייל").fill("test@example.invalid");
  await page.getByLabel("במה נוכל לעזור?").fill("בקשת בדיקה מקומית");
  await page.getByLabel(/אני מאשר/).check();
}

test("preview form validates and never reports success", async ({ page, request }) => {
  await page.goto("/contact");
  await page.getByRole("radio", { name: "בקשת הצעת מחיר" }).check();
  await page.getByRole("button", { name: "בדיקת פרטי הטופס" }).click();
  await expect(page.getByLabel("שם מלא")).toBeFocused();
  await expect(page.getByText("יש לציין את סוג העסק.")).toBeVisible();
  await fillContact(page);
  await page.getByLabel("סוג העסק").fill("חנות");
  await page.getByRole("button", { name: "בדיקת פרטי הטופס" }).click();
  await expect(page.getByRole("status")).toHaveText("הטופס עדיין אינו מחובר לקבלת פניות.");
  expect((await request.post("/api/contact", { data: {} })).status()).toBe(503);
  expect((await request.get("/api/contact")).status()).toBe(405);
});

test("configured contact preserves input on failure and shows confirmation on success", async ({ page }) => {
  let accepted = false;
  await page.route("**/api/contact", async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ consent: true, mode: "short" });
    await route.fulfill({ status: accepted ? 200 : 502, json: { code: accepted ? "accepted" : "failed" } });
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(configured + "/contact");
  await expect(page.getByRole("link", { name: "לשיחה בוואטסאפ" })).toHaveAttribute("href", "https://wa.me/12025550123");
  const surface = await page.locator(".contact-page").boundingBox();
  const floating = await page.locator(".whatsapp").boundingBox();
  expect(surface!.x).toBeGreaterThanOrEqual(floating!.x + floating!.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await fillContact(page);
  await page.getByRole("button", { name: "שליחת בקשה" }).click();
  await expect(page.getByRole("status")).toContainText("לא הצלחנו לשלוח");
  await expect(page.getByLabel("שם מלא")).toHaveValue("שם לדוגמה");
  accepted = true;
  await page.getByRole("button", { name: "שליחת בקשה" }).click();
  await expect(page.getByRole("status")).toContainText("הפנייה התקבלה.");
});

test("automated accessibility scan of all public routes", async ({ page }) => {
  for (const path of paths) {
    await page.goto(path);
    const issues = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(issues.violations, path).toEqual([]);
  }
});
