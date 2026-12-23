import { useCallback, useMemo, useRef, useState } from "react";
import {
  advanceSteps,
  completeSteps,
  failSteps,
  parseEsimError,
  startSteps,
  type EsimProfile,
  type Locale,
  type OperationKind,
  type OperationPhase,
  type OperationStep,
  type OperationStepId,
  type ProfileId,
  type ProfileListStatus,
} from "./domain";

export type OperationProgress = {
  report: (step: OperationStepId) => void;
};

export type EsimSdkAdapter = {
  listProfiles: () => Promise<EsimProfile[]>;
  enable: (id: ProfileId, progress?: OperationProgress) => Promise<EsimProfile[]>;
  disable: (
    id: ProfileId,
    progress?: OperationProgress,
  ) => Promise<EsimProfile[]>;
  switchTo: (
    id: ProfileId,
    progress?: OperationProgress,
  ) => Promise<EsimProfile[]>;
  download: (
    activationCode: string,
    progress?: OperationProgress,
  ) => Promise<EsimProfile[]>;
};

export function useEsimOperation(adapter: EsimSdkAdapter, locale: Locale = "zh") {
  const [listStatus, setListStatus] = useState<ProfileListStatus>({
    kind: "loading",
  });
  const [phase, setPhase] = useState<OperationPhase>({ status: "idle" });
  const [selectedId, setSelectedId] = useState<ProfileId>();
  const stepsRef = useRef<OperationStep[]>([]);

  const selected = useMemo(() => {
    if (listStatus.kind !== "ready" || !selectedId) {
      return undefined;
    }
    return listStatus.profiles.find((profile) => profile.id === selectedId);
  }, [listStatus, selectedId]);

  const reload = useCallback(async () => {
    setListStatus({ kind: "loading" });
    try {
      const profiles = await adapter.listProfiles();
      setListStatus({ kind: "ready", profiles });
      setSelectedId((current) => {
        if (current && profiles.some((profile) => profile.id === current)) {
          return current;
        }
        return profiles.find((profile) => profile.active)?.id ?? profiles[0]?.id;
      });
    } catch (error) {
      setListStatus({ kind: "error", error: parseEsimError(error, locale) });
    }
  }, [adapter, locale]);

  const request = useCallback((kind: OperationKind, profileId?: ProfileId) => {
    setPhase({ status: "confirming", kind, profileId });
  }, []);

  const cancel = useCallback(() => {
    setPhase({ status: "idle" });
  }, []);

  const confirm = useCallback(
    async (activationCode?: string) => {
      if (phase.status !== "confirming") {
        return;
      }
      const { kind, profileId } = phase;
      const initialSteps = startSteps(kind);
      stepsRef.current = initialSteps;
      setPhase({ status: "running", kind, profileId, steps: initialSteps });
      const progress: OperationProgress = {
        report: (step) => {
          const next = advanceSteps(stepsRef.current, step);
          stepsRef.current = next;
          setPhase((current) =>
            current.status === "running" ? { ...current, steps: next } : current,
          );
        },
      };
      try {
        let profiles: EsimProfile[];
        if (kind === "download") {
          profiles = await adapter.download(activationCode ?? "", progress);
        } else if (!profileId) {
          throw parseEsimError("PROFILE_NOT_FOUND", locale);
        } else if (kind === "enable") {
          profiles = await adapter.enable(profileId, progress);
        } else if (kind === "disable") {
          profiles = await adapter.disable(profileId, progress);
        } else {
          profiles = await adapter.switchTo(profileId, progress);
        }
        const steps = completeSteps(stepsRef.current);
        stepsRef.current = steps;
        setListStatus({ kind: "ready", profiles });
        setPhase({ status: "succeeded", kind, steps });
        return { ok: true as const, kind, profiles, steps };
      } catch (error) {
        const parsed = parseEsimError(error, locale);
        const steps = failSteps(stepsRef.current);
        stepsRef.current = steps;
        setPhase({ status: "failed", kind, error: parsed, steps });
        return { ok: false as const, kind, error: parsed, steps };
      }
    },
    [adapter, locale, phase],
  );

  return {
    listStatus,
    phase,
    selected,
    selectedId,
    setSelectedId,
    setPhase,
    reload,
    request,
    cancel,
    confirm,
  };
}
