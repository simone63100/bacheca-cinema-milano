import { expect, test } from "@playwright/test";
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

/**
 * Elimina account removes Bijoux's rows and the sign-in identity (neon_auth user, sessions, accounts).
 * Creates a real @bijoux.test user, so it runs only against localhost.
 */
const dbUrl =
  process.env.DATABASE_URL ?? readFileSync(".env.local", "utf8").match(/^DATABASE_URL="?([^"\n]+)/m)?.[1];
const base = process.env.E2E_BASE_URL ?? "http://localhost";
test.skip(!/^http:\/\/(localhost|127\.0\.0\.1)/.test(base), "crea utenti veri: solo in locale");

const email = `e2e-del-${Date.now()}@bijoux.test`;
const password = `prova-${Math.random().toString(36).slice(2, 10)}`;

test.afterAll(async () => {
  // safety net if the test failed half way
  if (!dbUrl) return;
  const sql = neon(dbUrl);
  await sql.query(`DELETE FROM users WHERE email = $1`, [email]);
  await sql.query(`DELETE FROM neon_auth."user" WHERE email = $1`, [email]);
});

test("Elimina account cancella dati e accesso", async ({ page }) => {
  const sql = neon(dbUrl!);
  await page.goto("/account");
  await page.getByRole("button", { name: "Crea account" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.locator("form").getByRole("button", { name: "Crea account" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Impostazioni", { timeout: 15_000 });
  await page.waitForLoadState("networkidle");

  const [u] = (await sql.query(`SELECT id FROM neon_auth."user" WHERE email = $1`, [email])) as { id: string }[];
  expect(u?.id).toBeTruthy();

  await page.getByRole("button", { name: "Elimina account" }).click();
  await page.getByRole("button", { name: "Elimina tutto" }).click();
  await page.waitForURL(/\/$/, { timeout: 15_000 });

  // neon_auth ids are uuid, Bijoux's users.id is text: one query each
  const count = async (query: string) => ((await sql.query(query, [u.id])) as { n: number }[])[0].n;
  expect(await count(`SELECT count(*)::int AS n FROM neon_auth."user" WHERE id = $1`)).toBe(0);
  expect(await count(`SELECT count(*)::int AS n FROM neon_auth.session WHERE "userId" = $1`)).toBe(0);
  expect(await count(`SELECT count(*)::int AS n FROM neon_auth.account WHERE "userId" = $1`)).toBe(0);
  expect(await count(`SELECT count(*)::int AS n FROM users WHERE id = $1`)).toBe(0);

  // the old password no longer opens anything
  await page.goto("/account");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.locator("form").getByRole("button", { name: "Entra" }).click();
  await expect(page.locator("form .err")).toBeVisible({ timeout: 15_000 });
});

test("la pagina privacy risponde e nomina i contitolari", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy");
  await expect(page.getByText("Alberto Di Maria e Simone Marcucci")).toBeVisible();
  await expect(page.getByRole("link", { name: "privacy@bijouxfilms.com" }).first()).toBeVisible();
});
