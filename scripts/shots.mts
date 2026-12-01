/** pnpm tsx scripts/shots.mts [baseUrl] [outDir] — every screen at 390 and 1280 (home Milano/Bogotá, panel, per sala, settings, account). */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const out = process.argv[3] ?? ".shots";
const browser = await chromium.launch();
// THEME=dark: every context starts with the dark theme stored, as a returning user would
if (process.env.THEME === "dark") {
  const nc = browser.newContext.bind(browser);
  browser.newContext = async (o?: Parameters<typeof nc>[0]) => {
    const c = await nc(o);
    await c.addInitScript({ content: "localStorage.setItem('bijoux.theme','dark')" });
    return c;
  };
}
for (const [name, viewport] of [
  ["390", { width: 390, height: 844 }],
  ["1280", { width: 1280, height: 800 }],
] as const) {
  for (const city of ["milano", "bogota"] as const) {
    const ctx = await browser.newContext({
      viewport,
      deviceScaleFactor: 2,
      geolocation: city === "milano" ? { latitude: 45.4642, longitude: 9.19 } : { latitude: 4.7465, longitude: -74.0462 },
      permissions: ["geolocation"],
      locale: "it-IT",
      timezoneId: city === "milano" ? "Europe/Rome" : "America/Bogota",
    });
    const page = await ctx.newPage();
    const shot = async (n: string) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${out}/${n}-${city}-${name}.png` });
    };
    await page.goto(city === "milano" ? base : `${base}/?citta=bogota`, { waitUntil: "networkidle" });
    await page.getByTestId("cover-active").waitFor();
    await page.waitForTimeout(1200);
    await shot("home");
    if (city === "bogota") { await ctx.close(); continue; }
    await page.getByTestId("cover-active").click();
    await page.getByTestId("panel").waitFor();
    await shot("pannello");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Per sala" }).click();
    await shot("sala");
    await page.getByRole("button", { name: /Impostazioni/ }).click();
    await shot("impostazioni");
    await page.goto(`${base}/account`, { waitUntil: "networkidle" });
    await shot("account");
    await ctx.close();
  }
}
console.log(`salvati in ${out}/`);
await browser.close();
