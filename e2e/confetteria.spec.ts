import { expect, test } from "@playwright/test";
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

/** Spec "Confetteria": the shop window, saved screenings with their .ics, and the watchlist seal. */
const dbUrl =
  process.env.DATABASE_URL ?? readFileSync(".env.local", "utf8").match(/^DATABASE_URL="?([^"\n]+)/m)?.[1];

async function ready(page: import("@playwright/test").Page, url = "/") {
  await page.goto(url);
  await page.waitForFunction(() => !!document.querySelector('[data-testid="cover-active"], .vrow, .vetrina-empty'));
}

test("Stasera è un elenco per orario, con filtri nell'indirizzo", async ({ page }) => {
  await ready(page);
  await page.getByRole("tab", { name: "Stasera" }).click();
  await expect(page).toHaveURL(/view=stasera/);
  const rows = page.getByTestId("vrow");
  await expect(rows.first()).toBeVisible();
  const times = await page.locator(".vrow .tag > span").evaluateAll((els) => els.map((e) => e.firstChild!.textContent!.trim()));
  const day = await page.locator(".vetrina-day").count(); // after the last screening the window is tomorrow, still in order
  expect(times.length).toBeGreaterThan(0);
  expect([...times].sort()).toEqual(times);
  expect(day).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "VO", exact: true }).click();
  await expect(page).toHaveURL(/f=vo/);
  await page.reload();
  await expect(page.locator('.chip[aria-pressed="true"]')).toHaveText("VO");
});

test("un cartellino salva la proiezione, resiste al ricaricamento, finisce in un .ics", async ({ page }) => {
  await ready(page, "/?view=stasera");
  const tag = page.locator(".vrow .tag").first();
  await tag.click();
  await expect(tag).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({ hasText: "salvato" })).toBeVisible();
  await page.reload();
  await expect(page.locator(".vrow .tag").first()).toHaveAttribute("aria-pressed", "true");
  const bag = page.locator("#saved-bag");
  await expect(bag).toHaveAccessibleName(/Salvati: 1 proiezione/);
  await bag.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Salvati" })).toBeVisible();
  const download = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Aggiungi al calendario" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("bijoux.ics");
  const ics = readFileSync(await file.path(), "utf8");
  expect(ics).toMatch(/^BEGIN:VCALENDAR\r\n/);
  expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  expect(ics).toMatch(/UID:.+@bijouxfilms\.com/);
  await expect(page.getByText("1 proiezione nel calendario")).toBeVisible();
  await page.getByRole("button", { name: "Svuota" }).click();
  await expect(page.locator("#saved-bag")).toHaveCount(0);
});

test.describe("watchlist", () => {
  test.skip(!!process.env.E2E_BASE_URL, "crea utenti veri: solo in locale");
  const email = `e2e-w-${Date.now()}@bijoux.test`;
  const password = `prova-${Math.random().toString(36).slice(2, 10)}`;

  test.afterAll(async () => {
    if (!dbUrl) return;
    const sql = neon(dbUrl);
    await sql.query(`DELETE FROM users WHERE email LIKE '%@bijoux.test'`);
    await sql.query(`DELETE FROM neon_auth."user" WHERE email LIKE '%@bijoux.test'`);
  });

  test("bollino oro e filtro Watchlist per chi ha la watchlist", async ({ page }) => {
    await page.goto("/account");
    await page.getByRole("button", { name: "Crea account" }).click();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.locator("form").getByRole("button", { name: "Crea account" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Impostazioni", { timeout: 15_000 });

    // a watchlist as Letterboxd would leave it: every film on in Milano in the next 36 hours, so the window has some
    const sql = neon(dbUrl!);
    const [u] = (await sql.query(`SELECT id FROM neon_auth."user" WHERE email = $1`, [email])) as { id: string }[];
    await sql.query(`INSERT INTO users (id, email) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING`, [u.id, email]);
    const films = (await sql.query(
      `SELECT DISTINCT f.tmdb_id FROM films f JOIN screenings s ON s.film_id = f.id JOIN cinemas c ON c.id = s.cinema_id
       WHERE c.city = 'milano' AND f.tmdb_id IS NOT NULL AND s.starts_at > now() AND s.starts_at < now() + interval '36 hours'`,
    )) as { tmdb_id: number }[];
    for (const f of films) await sql.query(`INSERT INTO user_films (user_id, tmdb_id, kind) VALUES ($1, $2, 'watchlist') ON CONFLICT DO NOTHING`, [u.id, f.tmdb_id]);

    await ready(page);
    await expect(page.locator(".cov .seal-lg").first()).toBeAttached();
    await expect(page.locator('.cov[aria-label$=", in watchlist"]').first()).toBeAttached();
    await page.getByRole("tab", { name: "Stasera" }).click();
    await page.getByRole("button", { name: "Watchlist", exact: true }).click();
    await expect(page.locator(".vrow").first()).toBeVisible();
    await expect(page.locator(".vrow .wrap-watchlist").first()).toHaveText("Watchlist");
    await page.screenshot({ path: "test-results/watchlist-stasera.png" });
  });
});
