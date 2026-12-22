import { describe, expect, it } from "vitest";
import { NAVIGATOR_CASEBOOK } from "./navigatorCasebook";

describe("public training casebook evidence boundaries", () => {
  it("preserves five distinct SPAN training cases and their example durations", () => {
    expect(NAVIGATOR_CASEBOOK.map(({ name, time }) => [name, time])).toEqual([
      ["Maria", "18 min"],
      ["James", "35 min"],
      ["Dorothy", "40 min"],
      ["Carlos", "22 min"],
      ["Keisha", "45 min"],
    ]);
  });

  it("distinguishes a saved draft, an appointment scheduled and unverified final submissions", () => {
    const [, james, dorothy, carlos, keisha] = NAVIGATOR_CASEBOOK;
    expect(james.outcome).toBe("Partial — NCWorks referral");
    expect(james.verification).toContain("draft saving");
    expect(james.verification).toContain("before confirmation");
    expect(dorothy.verification).toContain("not a health outcome");
    expect(dorothy.fullStory).toContain("schedules her appointment");
    expect(carlos.verification).toContain(
      "outcome of the housing application is not yet known"
    );
    expect(keisha.verification).toContain(
      "final FAFSA submission has not yet been verified"
    );
  });
});
