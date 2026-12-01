import { describe, expect, it } from "vitest";
import { directorNames, isLatin } from "@/lib/tmdb";

const d = (id: number, name: string) => ({ id, job: "Director", name });

describe("registi in caratteri latini", () => {
  it("riconosce la grafia latina, accenti compresi", () => {
    expect(isLatin("Shōhei Imamura")).toBe(true);
    expect(isLatin("Alexei German Sr.")).toBe(true);
    expect(isLatin("今村昌平")).toBe(false);
    expect(isLatin("اصغر فرهادی")).toBe(false);
  });
  it("prende il nome inglese, per persona, solo dove quello locale non è latino", () => {
    const local = [d(1, "今村昌平"), d(2, "Nanni Moretti"), { id: 3, job: "Writer", name: "大島渚" }];
    const en = [d(1, "Shōhei Imamura"), d(2, "Nanni Moretti (en)")];
    expect(directorNames(local, en)).toEqual(["Shōhei Imamura", "Nanni Moretti"]);
  });
  it("senza credits inglesi tiene il nome originale (la pipeline ripiega su quello stampato dalla sala)", () => {
    expect(directorNames([d(1, "나홍진")], null)).toEqual(["나홍진"]);
  });
});
