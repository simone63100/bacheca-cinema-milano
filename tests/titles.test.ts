import { describe, expect, it } from "vitest";
import { latinLetters, secondTitle } from "@/lib/titles";

describe("secondo titolo sotto quello italiano", () => {
  it("l'originale quando è in caratteri latini", () => {
    expect(secondTitle("La donna che visse due volte", "Vertigo", null)).toBe("Vertigo");
    expect(secondTitle("I dannati di Varsavia", "Kanał", null)).toBe("Kanał");
  });
  it("l'inglese quando l'originale non è latino", () => {
    expect(secondTitle("Ecco l'impero dei sensi", "愛のコリーダ", "In the Realm of the Senses")).toBe("In the Realm of the Senses");
  });
  it("niente quando ripete il titolo o manca", () => {
    expect(secondTitle("Your Name.", "君の名は。", "Your Name.")).toBeNull();
    expect(secondTitle("Casablanca", "Casablanca", null)).toBeNull();
    expect(secondTitle("Oci ciornie", "Очи черные", null)).toBeNull();
  });
  it("cifre e punteggiatura non rendono un titolo non latino", () => {
    expect(latinLetters("November 1963")).toBe(true);
    expect(latinLetters("北斗の拳")).toBe(false);
  });
});
