import { describe, expect, it } from "vitest";
import { REPORT_MAX, cleanBody, cleanContext, reportMail } from "@/lib/report-core";

describe("segnala un problema", () => {
  it("testo vuoto o di due lettere non parte, quello lungo viene tagliato", () => {
    expect(cleanBody("  ")).toBeNull();
    expect(cleanBody("ok")).toBeNull();
    expect(cleanBody("x".repeat(5000))).toHaveLength(REPORT_MAX);
  });
  it("il contesto tiene solo le chiavi note, come testo corto", () => {
    expect(cleanContext('{"city":"Bologna","film":"Hope","evil":"<script>","view":42}')).toEqual({ city: "Bologna", film: "Hope" });
    expect(cleanContext("non json")).toEqual({});
  });
  it("la mail escapa il testo e porta il contesto", () => {
    const m = reportMail("orari <sbagliati>", { city: "Roma", film: "Vertigo" }, "Mozilla/5.0");
    expect(m.subject).toBe("Bijoux · segnalazione (Roma)");
    expect(m.html).toContain("orari &lt;sbagliati&gt;");
    expect(m.text).toContain("Film aperto: Vertigo");
  });
});
