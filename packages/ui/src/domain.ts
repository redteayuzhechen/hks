import copyContract from "@hks/contract/copy.json";
import errorContract from "@hks/contract/errors.json";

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

export type OperationStepId =
  | "dispatch"
  | "authenticate"
  | "download"
  | "write"
  | "route"
  | "refresh";

export type OperationStepStatus = "pending" | "running" | "done" | "failed";

export type OperationStep = {
  id: OperationStepId;
  status: OperationStepStatus;
};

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

export const ESIM_ERROR_CODES = [
  "NETWORK",
  "PROFILE_NOT_FOUND",
  "ALREADY_ENABLED",
  "ALREADY_DISABLED",
  "SWITCH_BLOCKED",
  "DOWNLOAD_REJECTED",
  "INVALID_ACTIVATION_CODE",
  "LOAD_FAILED",
  "UNKNOWN",
] as const satisfies readonly EsimErrorCode[];

export type EsimError = {
  code: EsimErrorCode;
  title: string;
  detail: string;
  recovery: string;
};

export type OperationPhase =
  | { status: "idle" }
  | { status: "confirming"; kind: OperationKind; profileId?: ProfileId }
  | {
      status: "running";
      kind: OperationKind;
      profileId?: ProfileId;
      steps: OperationStep[];
    }
  | { status: "succeeded"; kind: OperationKind; steps: OperationStep[] }
  | {
      status: "failed";
      kind: OperationKind;
      error: EsimError;
      steps: OperationStep[];
    };

export type ProfileListStatus =
  | { kind: "loading" }
  | { kind: "error"; error: EsimError }
  | { kind: "ready"; profiles: EsimProfile[] };

type ErrorCopy = Omit<EsimError, "code">;

function isErrorCopy(value: unknown): value is ErrorCopy {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "title" in value &&
    "detail" in value &&
    "recovery" in value &&
    typeof value.title === "string" &&
    typeof value.detail === "string" &&
    typeof value.recovery === "string"
  );
}

function readCatalogCopy(code: EsimErrorCode, locale: Locale): ErrorCopy {
  const entry = errorContract.errors[code];
  const copy = locale === "zh" ? entry.zh : entry.en;
  if (!isErrorCopy(copy)) {
    throw new Error(`invalid error contract for ${code}`);
  }
  return copy;
}

const HOST_CODE_TO_UI = new Map<string, EsimErrorCode>();
for (const code of ESIM_ERROR_CODES) {
  HOST_CODE_TO_UI.set(code, code);
  for (const hostCode of errorContract.errors[code].hostCodes) {
    HOST_CODE_TO_UI.set(hostCode, code);
  }
}

export const OPERATION_COPY = copyContract.operations;
export const UI_COPY = copyContract.ui;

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
  return typeof value === "string" && ESIM_ERROR_CODES.some((code) => code === value);
}

export function mapHostErrorCode(value: unknown): EsimErrorCode {
  if (typeof value !== "string") {
    return "UNKNOWN";
  }
  return HOST_CODE_TO_UI.get(value) ?? "UNKNOWN";
}

export function esimError(code: EsimErrorCode, locale: Locale = "zh"): EsimError {
  return { code, ...readCatalogCopy(code, locale) };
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
  if (typeof code === "string") {
    return esimError(mapHostErrorCode(code), locale);
  }
  if (typeof value === "string") {
    return esimError(mapHostErrorCode(value), locale);
  }
  return esimError("UNKNOWN", locale);
}

export function isActivationCode(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }
  return /^(?:LPA:)?1\$[A-Za-z0-9.-]+\$[A-Za-z0-9._+-]+(?:\$[A-Za-z0-9._+-]+)*$/i.test(
    value.trim(),
  );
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

export function stepsFor(kind: OperationKind): OperationStepId[] {
  switch (kind) {
    case "enable":
      return ["dispatch", "authenticate", "write", "refresh"];
    case "disable":
      return ["dispatch", "write", "refresh"];
    case "switch":
      return ["dispatch", "authenticate", "write", "route", "refresh"];
    case "download":
      return ["dispatch", "authenticate", "download", "write", "refresh"];
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

export function startSteps(kind: OperationKind): OperationStep[] {
  return stepsFor(kind).map((id, index) => ({
    id,
    status: index === 0 ? "running" : "pending",
  }));
}

export function advanceSteps(
  steps: OperationStep[],
  nextId: OperationStepId,
): OperationStep[] {
  const nextIndex = steps.findIndex((step) => step.id === nextId);
  if (nextIndex < 0) {
    return steps;
  }
  return steps.map((step, index) => {
    if (index < nextIndex) {
      return { ...step, status: "done" };
    }
    if (index === nextIndex) {
      return { ...step, status: "running" };
    }
    return { ...step, status: "pending" };
  });
}

export function failSteps(steps: OperationStep[]): OperationStep[] {
  const runningIndex = steps.findIndex((step) => step.status === "running");
  const failIndex = runningIndex >= 0 ? runningIndex : 0;
  return steps.map((step, index) => {
    if (index < failIndex) {
      return { ...step, status: "done" };
    }
    if (index === failIndex) {
      return { ...step, status: "failed" };
    }
    return { ...step, status: "pending" };
  });
}

export function completeSteps(steps: OperationStep[]): OperationStep[] {
  return steps.map((step) => ({ ...step, status: "done" }));
}

export function stepLabel(
  id: OperationStepId,
  locale: Locale = "zh",
): string {
  const copy = UI_COPY[locale];
  switch (id) {
    case "dispatch":
      return copy.stepDispatch;
    case "authenticate":
      return copy.stepAuthenticate;
    case "download":
      return copy.stepDownload;
    case "write":
      return copy.stepWrite;
    case "route":
      return copy.stepRoute;
    case "refresh":
      return copy.stepRefresh;
    default: {
      const _exhaustive: never = id;
      return _exhaustive;
    }
  }
}

export function stepStatusLabel(
  status: OperationStepStatus,
  locale: Locale = "zh",
): string {
  const copy = UI_COPY[locale];
  switch (status) {
    case "pending":
      return copy.stepPending;
    case "running":
      return copy.stepRunning;
    case "done":
      return copy.stepDone;
    case "failed":
      return copy.stepFailed;
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}
