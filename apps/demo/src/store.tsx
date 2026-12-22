import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  esimError,
  parseEsimError,
  type EsimErrorCode,
  type EsimProfile,
  type Locale,
  type OperationKind,
  type OperationPhase,
  type ProfileListStatus,
} from "@hks/ui";
import { MockEsimSdk, type DemoScene } from "./mockSdk";

export type HistoryItem = {
  id: string;
  at: string;
  kind: OperationKind | "load";
  result: "succeeded" | "failed";
  profileName?: string;
  errorCode?: EsimErrorCode;
};

type DemoStore = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  scene: DemoScene;
  listStatus: ProfileListStatus;
  selectedId?: string;
  setSelectedId: (id: string) => void;
  phase: OperationPhase;
  setPhase: (phase: OperationPhase) => void;
  failNext: boolean;
  setFailNext: (value: boolean) => void;
  history: HistoryItem[];
  load: (scene: DemoScene) => Promise<void>;
  runConfirmed: (activationCode: string) => Promise<void>;
};

const StoreContext = createContext<DemoStore | null>(null);

function stamp(): string {
  return new Date().toLocaleTimeString();
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const sdk = useMemo(() => new MockEsimSdk("ready"), []);
  const [locale, setLocale] = useState<Locale>("zh");
  const [scene, setScene] = useState<DemoScene>("ready");
  const [listStatus, setListStatus] = useState<ProfileListStatus>({
    kind: "loading",
  });
  const [selectedId, setSelectedId] = useState<string>();
  const [phase, setPhase] = useState<OperationPhase>({ status: "idle" });
  const [failNext, setFailNext] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  async function load(nextScene: DemoScene, record = true) {
    sdk.setScene(nextScene);
    setScene(nextScene);
    setListStatus({ kind: "loading" });
    setPhase({ status: "idle" });
    try {
      const profiles = await sdk.listProfiles();
      setListStatus({ kind: "ready", profiles });
      setSelectedId(profiles.find((profile) => profile.active)?.id ?? profiles[0]?.id);
      if (record) {
        setHistory((items) => [
          {
            id: `${Date.now()}-load`,
            at: stamp(),
            kind: "load",
            result: "succeeded",
          },
          ...items,
        ]);
      }
    } catch (error) {
      const parsed = parseEsimError(error, locale);
      setListStatus({ kind: "error", error: parsed });
      if (record) {
        setHistory((items) => [
          {
            id: `${Date.now()}-load`,
            at: stamp(),
            kind: "load",
            result: "failed",
            errorCode: parsed.code,
          },
          ...items,
        ]);
      }
    }
  }

  useEffect(() => {
    void load("ready", false);
  }, []);

  useEffect(() => {
    setListStatus((status) =>
      status.kind === "error"
        ? { kind: "error", error: esimError(status.error.code, locale) }
        : status,
    );
    setPhase((current) =>
      current.status === "failed"
        ? { ...current, error: esimError(current.error.code, locale) }
        : current,
    );
  }, [locale]);

  async function runConfirmed(activationCode: string) {
    if (phase.status !== "confirming") {
      return;
    }
    const { kind, profileId } = phase;
    const selected =
      listStatus.kind === "ready"
        ? listStatus.profiles.find((profile) => profile.id === profileId)
        : undefined;
    setPhase({ status: "running", kind, profileId });
    sdk.failNext = failNext;
    setFailNext(false);
    try {
      let profiles: EsimProfile[];
      if (kind === "download") {
        profiles = await sdk.download(activationCode);
      } else if (!profileId) {
        throw parseEsimError("PROFILE_NOT_FOUND", locale);
      } else if (kind === "enable") {
        profiles = await sdk.enable(profileId);
      } else if (kind === "disable") {
        profiles = await sdk.disable(profileId);
      } else {
        profiles = await sdk.switchTo(profileId);
      }
      setListStatus({ kind: "ready", profiles });
      setPhase({ status: "succeeded", kind });
      setHistory((items) => [
        {
          id: `${Date.now()}-${kind}`,
          at: stamp(),
          kind,
          result: "succeeded",
          profileName: selected?.nickname,
        },
        ...items,
      ]);
    } catch (error) {
      const parsed = parseEsimError(error, locale);
      setPhase({ status: "failed", kind, error: parsed });
      setHistory((items) => [
        {
          id: `${Date.now()}-${kind}`,
          at: stamp(),
          kind,
          result: "failed",
          profileName: selected?.nickname,
          errorCode: parsed.code,
        },
        ...items,
      ]);
    }
  }

  const value: DemoStore = {
    locale,
    setLocale,
    scene,
    listStatus,
    selectedId,
    setSelectedId,
    phase,
    setPhase,
    failNext,
    setFailNext,
    history,
    load,
    runConfirmed,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useDemoStore(): DemoStore {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error("DemoProvider missing");
  }
  return store;
}
