import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/** WCAG 2 contrast on the real tokens in app/globals.css (refs/orange-v1.html: bianco solo grande sull'arancio, inchiostro per il piccolo). */
const css = readFileSync(path.join(__dirname, "..", "app", "globals.css"), "utf8");
const token = (name: string) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"));
  if (!m) throw new Error(`token --${name} non trovato`);
  return m[1];
};
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("contrasto AA dei token (stanza arancio, foglio bianco)", () => {
  // testo piccolo: 4.5:1
  const small: [string, string][] = [
    ["ink", "or"], // inchiostro sulla stanza arancio
    ["ink", "wh"], // inchiostro sul foglio
    ["or-d", "wh"], // link e azioni sul foglio
  ];
  for (const [fg, bg] of small) {
    it(`${fg} su ${bg} ≥ 4.5:1`, () => {
      expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(4.5);
    });
  }

  // testo grande (>= 24px, o >= 19px in grassetto): 3:1
  const large: [string, string][] = [
    ["wh", "or"], // titoli, orari, voce attiva
    ["or", "wh"], // orari sul foglio
  ];
  for (const [fg, bg] of large) {
    it(`${fg} su ${bg} ≥ 3:1 (solo testo grande)`, () => {
      expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(3);
    });
  }

  it("il bianco sull'arancio NON passa come testo piccolo: per questo il testo piccolo è inchiostro", () => {
    expect(ratio(token("wh"), token("or"))).toBeLessThan(4.5);
  });
});

describe("contrasto AA del tema buio", () => {
  const small: [string, string][] = [
    ["sand", "dark"], // testo piccolo sulla sala buia
    ["cream", "dark-2"], // testo sul foglio degli orari
    ["peach", "dark-2"], // link, giorni e orari sul foglio
    ["peach", "dark"],
    ["ink", "or"], // riga scelta, giorno scelto, bottone
    ["ink", "cream"], // striscia di errore e di dati vecchi
  ];
  for (const [fg, bg] of small) {
    it(`${fg} su ${bg} ≥ 4.5:1`, () => {
      expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(4.5);
    });
  }
  it("cream su dark ≥ 4.5:1 (titoli e voce attiva)", () => {
    expect(ratio(token("cream"), token("dark"))).toBeGreaterThanOrEqual(4.5);
  });
});
