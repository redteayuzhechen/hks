import { describe, expect, it } from "vitest";
import { parseProfileId, type OperationStepId } from "./domain";
import { MockEsimAdapter } from "./mockAdapter";

describe("MockEsimAdapter", () => {
  it("reports switch progress steps in order", async () => {
    const adapter = new MockEsimAdapter({ stepMs: 0 });
    const seen: OperationStepId[] = [];
    await adapter.switchTo(parseProfileId("profile-cucc"), {
      report: (step) => seen.push(step),
    });
    expect(seen).toEqual([
      "dispatch",
      "authenticate",
      "write",
      "route",
      "refresh",
    ]);
  });

  it("stops on the authentication step when an error is injected", async () => {
    const adapter = new MockEsimAdapter({ stepMs: 0 });
    adapter.injectCode = "NETWORK";
    const seen: OperationStepId[] = [];
    await expect(
      adapter.switchTo(parseProfileId("profile-cucc"), {
        report: (step) => seen.push(step),
      }),
    ).rejects.toMatchObject({ code: "NETWORK" });
    expect(seen).toEqual(["dispatch", "authenticate"]);
  });
});
