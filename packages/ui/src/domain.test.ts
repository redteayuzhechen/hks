import { describe, expect, it } from "vitest";
import {
  advanceSteps,
  canDisable,
  canEnable,
  canSwitch,
  esimError,
  failSteps,
  isActivationCode,
  parseEsimError,
  parseIccid,
  parseProfileId,
  profileStateLabel,
  startSteps,
  stepsFor,
  type EsimProfile,
} from "./domain";

const active: EsimProfile = {
  id: parseProfileId("p-1"),
  iccid: parseIccid("8986001234567890123"),
  nickname: "工作卡",
  provider: "中国移动",
  state: "enabled",
  active: true,
};

const spare: EsimProfile = {
  ...active,
  id: parseProfileId("p-2"),
  nickname: "备用卡",
  state: "disabled",
  active: false,
};

describe("domain rules", () => {
  it("labels the active profile as currently in use", () => {
    expect(profileStateLabel(active)).toBe("当前在用");
    expect(profileStateLabel(spare)).toBe("已停用");
  });

  it("allows enable only on a disabled profile", () => {
    expect(canEnable(spare)).toBe(true);
    expect(canEnable(active)).toBe(false);
  });

  it("blocks disable and switch on the active profile", () => {
    expect(canDisable(active)).toBe(false);
    expect(canSwitch(active)).toBe(false);
    expect(canSwitch(spare)).toBe(true);
  });

  it("maps a known error code to fixed copy", () => {
    expect(esimError("INVALID_ACTIVATION_CODE")).toEqual({
      code: "INVALID_ACTIVATION_CODE",
      title: "激活码无效",
      detail: "激活码为空，或不符合 LPA 激活码格式。",
      recovery: "核对激活码后重新输入。",
    });
  });

  it("falls back to UNKNOWN for unrecognized errors", () => {
    expect(parseEsimError({ code: "NOPE" }).code).toBe("UNKNOWN");
    expect(parseEsimError("NETWORK").code).toBe("NETWORK");
  });

  it("maps provisional host codes onto UI codes", () => {
    expect(parseEsimError({ code: "PROVISIONAL_TIMEOUT" }).code).toBe("NETWORK");
  });

  it("accepts LPA activation codes and rejects the old demo shape", () => {
    expect(isActivationCode("LPA:1$SMDP.EXAMPLE$MATCH")).toBe(true);
    expect(isActivationCode("1$smdp.example.com$HKS-DEMO-01")).toBe(true);
    expect(isActivationCode("ABCD-1234")).toBe(false);
    expect(isActivationCode("short")).toBe(false);
  });

  it("returns English copy when locale is en", () => {
    expect(profileStateLabel(active, "en")).toBe("Active");
    expect(esimError("NETWORK", "en").title).toBe("Network unavailable");
  });

  it("starts a switch on the first progress step", () => {
    expect(stepsFor("switch")).toEqual([
      "dispatch",
      "authenticate",
      "write",
      "route",
      "refresh",
    ]);
    expect(startSteps("switch")[0]).toEqual({
      id: "dispatch",
      status: "running",
    });
  });

  it("advances and fails progress steps", () => {
    const advanced = advanceSteps(startSteps("switch"), "authenticate");
    expect(advanced[0]?.status).toBe("done");
    expect(advanced[1]?.status).toBe("running");
    expect(failSteps(advanced)[1]?.status).toBe("failed");
  });
});
