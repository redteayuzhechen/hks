export type ProfileId = string & { readonly __brand: "ProfileId" };
export type Iccid = string & { readonly __brand: "Iccid" };

export type ProfileState = "enabled" | "disabled";
export type Locale = "zh" | "en";

export type EsimProfile = {
  id: ProfileId;
  iccid: Iccid;
  nickname: string;
  provider: string;
  state: ProfileState;
  active: boolean;
};

export type OperationKind = "enable" | "disable" | "switch" | "download";

export type EsimErrorCode =
  | "NETWORK"
  | "PROFILE_NOT_FOUND"
  | "ALREADY_ENABLED"
  | "ALREADY_DISABLED"
  | "SWITCH_BLOCKED"
  | "DOWNLOAD_REJECTED"
  | "INVALID_ACTIVATION_CODE"
  | "LOAD_FAILED"
  | "UNKNOWN";

export type EsimError = {
  code: EsimErrorCode;
  title: string;
  detail: string;
  recovery: string;
};

export type OperationPhase =
  | { status: "idle" }
  | { status: "confirming"; kind: OperationKind; profileId?: ProfileId }
  | { status: "running"; kind: OperationKind; profileId?: ProfileId }
  | { status: "succeeded"; kind: OperationKind }
  | { status: "failed"; kind: OperationKind; error: EsimError };

export type ProfileListStatus =
  | { kind: "loading" }
  | { kind: "error"; error: EsimError }
  | { kind: "ready"; profiles: EsimProfile[] };

const ERROR_CATALOG: Record<
  Locale,
  Record<EsimErrorCode, Omit<EsimError, "code">>
> = {
  zh: {
    NETWORK: {
      title: "网络不可用",
      detail: "当前无法连上 eSIM 服务。",
      recovery: "检查车机或主机网络后重试。",
    },
    PROFILE_NOT_FOUND: {
      title: "找不到码号",
      detail: "这张码号已不在当前设备上。",
      recovery: "刷新码号列表后再操作。",
    },
    ALREADY_ENABLED: {
      title: "码号已启用",
      detail: "这张码号已经处于启用状态。",
      recovery: "刷新列表，确认当前状态。",
    },
    ALREADY_DISABLED: {
      title: "码号已停用",
      detail: "这张码号已经处于停用状态。",
      recovery: "刷新列表，确认当前状态。",
    },
    SWITCH_BLOCKED: {
      title: "无法切卡",
      detail: "当前条件不允许切换到这张码号。",
      recovery: "确认目标码号可用后重试。",
    },
    DOWNLOAD_REJECTED: {
      title: "下载被拒绝",
      detail: "服务端拒绝了这次码号下载。",
      recovery: "核对激活码和套餐状态后重试。",
    },
    INVALID_ACTIVATION_CODE: {
      title: "激活码无效",
      detail: "激活码为空，或格式不符合要求。",
      recovery: "核对激活码后重新输入。",
    },
    LOAD_FAILED: {
      title: "码号列表加载失败",
      detail: "暂时读不到设备上的码号。",
      recovery: "检查 SDK 连接后重新加载。",
    },
    UNKNOWN: {
      title: "操作失败",
      detail: "发生了未分类的错误。",
      recovery: "记录错误码后联系支持，并用标准 Demo 复现。",
    },
  },
  en: {
    NETWORK: {
      title: "Network unavailable",
      detail: "The eSIM service cannot be reached.",
      recovery: "Check the vehicle or host network, then retry.",
    },
    PROFILE_NOT_FOUND: {
      title: "Profile not found",
      detail: "This profile is no longer on the device.",
      recovery: "Reload the profile list, then retry.",
    },
    ALREADY_ENABLED: {
      title: "Profile already enabled",
      detail: "This profile is already enabled.",
      recovery: "Reload the list and confirm the current state.",
    },
    ALREADY_DISABLED: {
      title: "Profile already disabled",
      detail: "This profile is already disabled.",
      recovery: "Reload the list and confirm the current state.",
    },
    SWITCH_BLOCKED: {
      title: "Switch blocked",
      detail: "The current conditions do not allow switching to this profile.",
      recovery: "Confirm the target profile is available, then retry.",
    },
    DOWNLOAD_REJECTED: {
      title: "Download rejected",
      detail: "The service rejected this profile download.",
      recovery: "Check the activation code and plan status, then retry.",
    },
    INVALID_ACTIVATION_CODE: {
      title: "Invalid activation code",
      detail: "The activation code is empty or has an invalid format.",
      recovery: "Check the activation code and enter it again.",
    },
    LOAD_FAILED: {
      title: "Profile list failed to load",
      detail: "The profiles on this device cannot be read right now.",
      recovery: "Check the SDK connection, then reload.",
    },
    UNKNOWN: {
      title: "Operation failed",
      detail: "An unclassified error occurred.",
      recovery: "Record the error code, contact support, and reproduce it in the standard demo.",
    },
  },
};

export const OPERATION_COPY: Record<
  Locale,
  Record<
    OperationKind,
    { verb: string; confirmTitle: string; confirmBody: string; success: string }
  >
> = {
  zh: {
    enable: {
      verb: "启用",
      confirmTitle: "确认启用码号",
      confirmBody: "启用后，这张码号可以承载业务流量。",
      success: "码号已启用。",
    },
    disable: {
      verb: "停用",
      confirmTitle: "确认停用码号",
      confirmBody: "停用后，这张码号不再承载业务流量。",
      success: "码号已停用。",
    },
    switch: {
      verb: "切换",
      confirmTitle: "确认切换码号",
      confirmBody: "切换后，当前在用卡会停用，目标码号会成为在用卡。",
      success: "已切换到目标码号。",
    },
    download: {
      verb: "下载",
      confirmTitle: "确认下载码号",
      confirmBody: "下载会把新码号写入当前设备，写入后默认停用。",
      success: "码号已下载。",
    },
  },
  en: {
    enable: {
      verb: "Enable",
      confirmTitle: "Enable this profile?",
      confirmBody: "After enable, this profile can carry service traffic.",
      success: "Profile enabled.",
    },
    disable: {
      verb: "Disable",
      confirmTitle: "Disable this profile?",
      confirmBody: "After disable, this profile no longer carries service traffic.",
      success: "Profile disabled.",
    },
    switch: {
      verb: "Switch",
      confirmTitle: "Switch to this profile?",
      confirmBody: "The current profile will be disabled, and the target profile will become active.",
      success: "Switched to the target profile.",
    },
    download: {
      verb: "Download",
      confirmTitle: "Download this profile?",
      confirmBody: "Download writes a new profile to the device. It stays disabled after download.",
      success: "Profile downloaded.",
    },
  },
};

export const UI_COPY: Record<
  Locale,
  {
    loadingProfiles: string;
    emptyTitle: string;
    emptyDetail: string;
    retry: string;
    cancel: string;
    confirmPrefix: string;
    errorCode: string;
    targetProfile: string;
    runningPrefix: string;
    runningSuffix: string;
    done: string;
    switchTo: string;
    enable: string;
    disable: string;
    active: string;
    enabled: string;
    disabled: string;
    closeDialog: string;
  }
> = {
  zh: {
    loadingProfiles: "正在加载码号列表",
    emptyTitle: "还没有码号",
    emptyDetail: "当前设备上没有可管理的 eSIM 码号。下载一张码号后会出现在这里。",
    retry: "重试",
    cancel: "取消",
    confirmPrefix: "确认",
    errorCode: "错误码",
    targetProfile: "目标码号",
    runningPrefix: "正在",
    runningSuffix: "码号",
    done: "操作完成",
    switchTo: "切换到此卡",
    enable: "启用",
    disable: "停用",
    active: "当前在用",
    enabled: "已启用",
    disabled: "已停用",
    closeDialog: "关闭弹窗",
  },
  en: {
    loadingProfiles: "Loading profiles",
    emptyTitle: "No profiles yet",
    emptyDetail: "This device has no manageable eSIM profiles. Download one to see it here.",
    retry: "Retry",
    cancel: "Cancel",
    confirmPrefix: "Confirm ",
    errorCode: "Error code",
    targetProfile: "Target profile",
    runningPrefix: "",
    runningSuffix: " in progress",
    done: "Operation complete",
    switchTo: "Switch to this profile",
    enable: "Enable",
    disable: "Disable",
    active: "Active",
    enabled: "Enabled",
    disabled: "Disabled",
    closeDialog: "Close dialog",
  },
};

export function isProfileId(value: unknown): value is ProfileId {
  return typeof value === "string" && value.trim().length > 0;
}

export function parseProfileId(value: unknown): ProfileId {
  if (!isProfileId(value)) {
    throw new Error("invalid profile id");
  }
  return value;
}

export function isIccid(value: unknown): value is Iccid {
  return typeof value === "string" && /^\d{18,22}$/.test(value);
}

export function parseIccid(value: unknown): Iccid {
  if (!isIccid(value)) {
    throw new Error("invalid iccid");
  }
  return value;
}

export function isEsimErrorCode(value: unknown): value is EsimErrorCode {
  return typeof value === "string" && value in ERROR_CATALOG.zh;
}

export function esimError(code: EsimErrorCode, locale: Locale = "zh"): EsimError {
  return { code, ...ERROR_CATALOG[locale][code] };
}

export function operationCopy(kind: OperationKind, locale: Locale = "zh") {
  return OPERATION_COPY[locale][kind];
}

function readErrorCode(value: unknown): unknown {
  if (typeof value !== "object" || value === null || !("code" in value)) {
    return undefined;
  }
  return value.code;
}

export function parseEsimError(value: unknown, locale: Locale = "zh"): EsimError {
  const code = readErrorCode(value);
  if (isEsimErrorCode(code)) {
    return esimError(code, locale);
  }
  if (isEsimErrorCode(value)) {
    return esimError(value, locale);
  }
  return esimError("UNKNOWN", locale);
}

export function isActivationCode(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9-]{8,64}$/.test(value.trim());
}

export function profileStateLabel(
  profile: EsimProfile,
  locale: Locale = "zh",
): string {
  const copy = UI_COPY[locale];
  if (profile.active) {
    return copy.active;
  }
  if (profile.state === "enabled") {
    return copy.enabled;
  }
  return copy.disabled;
}

export function canEnable(profile: EsimProfile): boolean {
  return profile.state === "disabled";
}

export function canDisable(profile: EsimProfile): boolean {
  return profile.state === "enabled" && !profile.active;
}

export function canSwitch(profile: EsimProfile): boolean {
  return !profile.active;
}
