import {
  esimError,
  isActivationCode,
  parseIccid,
  parseProfileId,
  stepsFor,
  type EsimErrorCode,
  type EsimProfile,
  type OperationKind,
  type OperationStepId,
  type ProfileId,
} from "./domain";
import type { EsimSdkAdapter, OperationProgress } from "./headless";

export type MockScene = "ready" | "empty" | "load-failed";

export type MockEsimAdapterOptions = {
  stepMs?: number;
};

const SEED: EsimProfile[] = [
  {
    id: parseProfileId("profile-cmcc"),
    iccid: parseIccid("8986001234567890123"),
    nickname: "工作卡",
    provider: "中国移动",
    state: "enabled",
    active: true,
  },
  {
    id: parseProfileId("profile-cucc"),
    iccid: parseIccid("8986011234567890123"),
    nickname: "备用卡",
    provider: "中国联通",
    state: "disabled",
    active: false,
  },
  {
    id: parseProfileId("profile-roam"),
    iccid: parseIccid("8986021234567890123"),
    nickname: "海外漫游",
    provider: "RedteaGO",
    state: "disabled",
    active: false,
  },
];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function failStepFor(kind: OperationKind): OperationStepId {
  return kind === "disable" ? "write" : "authenticate";
}

export class MockEsimAdapter implements EsimSdkAdapter {
  private profiles: EsimProfile[] = SEED.map((profile) => ({ ...profile }));
  private scene: MockScene = "ready";
  private stepMs: number;
  injectCode: EsimErrorCode | null = null;

  constructor(options: MockEsimAdapterOptions = {}) {
    this.stepMs = options.stepMs ?? 480;
  }

  setScene(scene: MockScene) {
    this.scene = scene;
    if (scene === "ready") {
      this.profiles = SEED.map((profile) => ({ ...profile }));
    }
    if (scene === "empty") {
      this.profiles = [];
    }
  }

  async listProfiles(): Promise<EsimProfile[]> {
    await wait(Math.min(this.stepMs, 300));
    this.throwIfInjected();
    if (this.scene === "load-failed") {
      throw esimError("LOAD_FAILED");
    }
    return this.profiles.map((profile) => ({ ...profile }));
  }

  async enable(
    id: ProfileId,
    progress?: OperationProgress,
  ): Promise<EsimProfile[]> {
    return this.run("enable", id, progress, (profile) => {
      if (profile.state === "enabled") {
        throw esimError("ALREADY_ENABLED");
      }
      profile.state = "enabled";
    });
  }

  async disable(
    id: ProfileId,
    progress?: OperationProgress,
  ): Promise<EsimProfile[]> {
    return this.run("disable", id, progress, (profile) => {
      if (profile.active) {
        throw esimError("SWITCH_BLOCKED");
      }
      if (profile.state === "disabled") {
        throw esimError("ALREADY_DISABLED");
      }
      profile.state = "disabled";
    });
  }

  async switchTo(
    id: ProfileId,
    progress?: OperationProgress,
  ): Promise<EsimProfile[]> {
    return this.run("switch", id, progress, (profile) => {
      if (profile.active) {
        throw esimError("SWITCH_BLOCKED");
      }
      for (const item of this.profiles) {
        if (item.id === profile.id) {
          item.active = true;
          item.state = "enabled";
        } else if (item.active) {
          item.active = false;
          item.state = "disabled";
        }
      }
    });
  }

  async download(
    activationCode: string,
    progress?: OperationProgress,
  ): Promise<EsimProfile[]> {
    await this.playStep("dispatch", progress);
    if (!isActivationCode(activationCode)) {
      throw esimError("INVALID_ACTIVATION_CODE");
    }
    if (activationCode.toUpperCase().includes("REJECT")) {
      throw esimError("DOWNLOAD_REJECTED");
    }
    await this.playRemaining("download", "dispatch", progress);
    const nextIndex = this.profiles.length + 1;
    this.profiles.push({
      id: parseProfileId(`profile-new-${nextIndex}`),
      iccid: parseIccid(`89860912345678901${String(nextIndex).padStart(2, "0")}`),
      nickname: `新码号 ${nextIndex}`,
      provider: "下载配置",
      state: "disabled",
      active: false,
    });
    this.scene = "ready";
    return this.profiles.map((profile) => ({ ...profile }));
  }

  private async run(
    kind: OperationKind,
    id: ProfileId,
    progress: OperationProgress | undefined,
    mutate: (profile: EsimProfile) => void,
  ): Promise<EsimProfile[]> {
    await this.playStep("dispatch", progress);
    const profile = this.profiles.find((item) => item.id === id);
    if (!profile) {
      throw esimError("PROFILE_NOT_FOUND");
    }
    await this.playRemaining(kind, "dispatch", progress);
    mutate(profile);
    return this.profiles.map((item) => ({ ...item }));
  }

  private async playRemaining(
    kind: OperationKind,
    after: OperationStepId,
    progress?: OperationProgress,
  ) {
    const steps = stepsFor(kind);
    const start = steps.indexOf(after) + 1;
    for (const step of steps.slice(start)) {
      await this.playStep(step, progress);
      this.throwIfInjectedAt(kind, step);
    }
  }

  private async playStep(
    step: OperationStepId,
    progress?: OperationProgress,
  ) {
    progress?.report(step);
    await wait(this.stepMs);
  }

  private throwIfInjectedAt(kind: OperationKind, step: OperationStepId) {
    if (this.injectCode && step === failStepFor(kind)) {
      this.throwIfInjected();
    }
  }

  private throwIfInjected() {
    if (!this.injectCode) {
      return;
    }
    const code = this.injectCode;
    this.injectCode = null;
    throw esimError(code);
  }
}
