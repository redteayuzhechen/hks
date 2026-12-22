import {
  esimError,
  isActivationCode,
  parseIccid,
  parseProfileId,
  type EsimProfile,
  type ProfileId,
} from "@hks/ui";

export type DemoScene = "ready" | "empty" | "load-failed";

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

export class MockEsimSdk {
  private profiles: EsimProfile[] = SEED.map((profile) => ({ ...profile }));
  failNext = false;

  constructor(private scene: DemoScene = "ready") {}

  setScene(scene: DemoScene) {
    this.scene = scene;
    if (scene === "ready") {
      this.profiles = SEED.map((profile) => ({ ...profile }));
    }
    if (scene === "empty") {
      this.profiles = [];
    }
  }

  async listProfiles(): Promise<EsimProfile[]> {
    await wait(400);
    if (this.scene === "load-failed") {
      throw esimError("LOAD_FAILED");
    }
    return this.profiles.map((profile) => ({ ...profile }));
  }

  async enable(id: ProfileId): Promise<EsimProfile[]> {
    return this.run(id, (profile) => {
      if (profile.state === "enabled") {
        throw esimError("ALREADY_ENABLED");
      }
      profile.state = "enabled";
    });
  }

  async disable(id: ProfileId): Promise<EsimProfile[]> {
    return this.run(id, (profile) => {
      if (profile.active) {
        throw esimError("SWITCH_BLOCKED");
      }
      if (profile.state === "disabled") {
        throw esimError("ALREADY_DISABLED");
      }
      profile.state = "disabled";
    });
  }

  async switchTo(id: ProfileId): Promise<EsimProfile[]> {
    return this.run(id, (profile) => {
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

  async download(activationCode: string): Promise<EsimProfile[]> {
    await wait(600);
    this.throwIfForced();
    if (!isActivationCode(activationCode)) {
      throw esimError("INVALID_ACTIVATION_CODE");
    }
    const nextIndex = this.profiles.length + 1;
    const iccid = parseIccid(`89860912345678901${String(nextIndex).padStart(2, "0")}`);
    this.profiles.push({
      id: parseProfileId(`profile-new-${nextIndex}`),
      iccid,
      nickname: `新码号 ${nextIndex}`,
      provider: "下载配置",
      state: "disabled",
      active: false,
    });
    this.scene = "ready";
    return this.profiles.map((profile) => ({ ...profile }));
  }

  private async run(
    id: ProfileId,
    mutate: (profile: EsimProfile) => void,
  ): Promise<EsimProfile[]> {
    await wait(600);
    this.throwIfForced();
    const profile = this.profiles.find((item) => item.id === id);
    if (!profile) {
      throw esimError("PROFILE_NOT_FOUND");
    }
    mutate(profile);
    return this.profiles.map((item) => ({ ...item }));
  }

  private throwIfForced() {
    if (!this.failNext) {
      return;
    }
    this.failNext = false;
    throw esimError("NETWORK");
  }
}

