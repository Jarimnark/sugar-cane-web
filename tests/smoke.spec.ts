import { test, expect, type Page } from "@playwright/test";

// Runs against the real local API with the seed data (Test User owns Neon Runner).
const DEV_COOKIE = {
  name: "session_id",
  value: "dev_session_token_1234567890abcdef0000000000000000",
  domain: "localhost",
  path: "/",
};
const GAME = "/games/neon-runner";

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

async function noHorizontalScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test.describe("Public (guest)", () => {
  test("home shows the hero and the rows", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: "Trending" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Most liked" })).toBeVisible();
    await noHorizontalScroll(page);
    expect(errors).toEqual([]);
  });

  test("browse filters and sort", async ({ page }) => {
    await page.goto("/browse");
    await expect(page.getByRole("heading", { level: 1, name: "Browse" })).toBeVisible();
    await page.getByRole("tab", { name: "Newest" }).click();
    await expect(page).toHaveURL(/sort=newest/);
  });

  test("game page: Play, facts and the guest comment box", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(GAME);
    await expect(page.getByRole("heading", { level: 1, name: "Neon Runner" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Play/ }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "ความคิดเห็น" })).toBeVisible();
    await expect(page.getByText("Login เพื่อใช้ชื่อของคุณ")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("Like as a guest asks to Login", async ({ page }) => {
    await page.goto(GAME);
    await page.locator(".hb-gpage").getByRole("button", { name: /Like/ }).first().click();
    await expect(page.getByRole("status").getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("login page keeps next", async ({ page }) => {
    await page.goto("/login?next=/my-list");
    for (const p of ["Google", "Facebook", "Discord"]) {
      await expect(page.getByRole("button", { name: `Continue with ${p}` })).toBeVisible();
    }
    // Stop at the API's start URL instead of following the redirect to Discord.
    const isStart = (url: URL) => url.pathname.endsWith("/auth/discord/start");
    await page.route(isStart, (route) => route.fulfill({ status: 200, contentType: "text/html", body: "ok" }));
    const start = page.waitForRequest((req) => isStart(new URL(req.url())));
    await page.getByRole("button", { name: "Continue with Discord" }).click();
    expect((await start).url()).toMatch(/next=%2Fmy-list/);
  });

  test("private pages send guests to Login", async ({ page }) => {
    await page.goto("/my-list");
    await expect(page).toHaveURL(/\/login\?next=%2Fmy-list/);
  });

  // The loading skeleton streams first, so Next keeps status 200 and marks the page noindex.
  test("unknown game shows the not-found page", async ({ page }) => {
    await page.goto("/games/does-not-exist-xyz");
    await expect(page.getByRole("heading", { level: 1, name: "ไม่เจอหน้านี้" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", "noindex");
  });
});

test.describe("Signed in (dev cookie)", () => {
  test.beforeEach(async ({ context }) => {
    await context.addCookies([DEV_COOKIE]);
  });

  test("my list", async ({ page }) => {
    await page.goto("/my-list");
    await expect(page.getByRole("heading", { level: 1, name: "My list" })).toBeVisible();
  });

  test("my games tabs", async ({ page }) => {
    await page.goto("/games/mine");
    await expect(page.getByRole("heading", { level: 1, name: "My games" })).toBeVisible();
    await page.getByRole("tab", { name: /Published/ }).click();
    await expect(page.getByRole("tab", { name: /Published/ })).toHaveAttribute("aria-selected", "true");
  });

  test("add game: Publish on an empty form marks the missing fields", async ({ page }) => {
    await page.goto("/games/new");
    await page.getByRole("button", { name: "Publish" }).first().click();
    await expect(page.getByLabel("ชื่อเกม")).toBeFocused();
    await expect(page.locator("[aria-invalid=true]").first()).toBeVisible();
  });

  test("settings: theme switch", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
    await page.getByRole("tab", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("tab", { name: "System" }).click();
  });

  test("comment: post, then delete", async ({ page }) => {
    await page.goto(GAME);
    const text = `smoke ${Date.now()}`;
    await page.getByRole("textbox", { name: "ความคิดเห็น" }).fill(text);
    await page.getByRole("button", { name: "Post" }).click();
    const comment = page.locator("article", { hasText: text });
    await expect(comment).toBeVisible();
    await comment.getByRole("button", { name: /Delete/ }).click();
    await expect(comment).toHaveCount(0);
  });

  test("developer profile from the game page", async ({ page }) => {
    await page.goto(GAME);
    await page.locator(".hb-gpage a[href^='/u/']").first().click();
    await expect(page.getByRole("heading", { level: 1, name: "Test User" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "เกมที่ Publish" })).toBeVisible();
  });
});
