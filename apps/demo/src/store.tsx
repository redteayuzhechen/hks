import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ESIM_ERROR_CODES,
  esimError,
  useEsimOperation,
  type EsimErrorCode,
  type Locale,
  type OperationKind,
  type OperationStep,
} from "@hks/ui";
import { MockEsimAdapter, type MockScene } from "@hks/ui/mock";

export type HistoryItem = {
  id: string;
  at: string;
  kind: OperationKind | "load";
  result: "succeeded" | "failed";
  profileName?: string;
  errorCode?: EsimErrorCode;
  steps?: OperationStep[];
};

type DemoStore = ReturnType<typeof useEsimOperation> & {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  scene: MockScene;
  injectCode: EsimErrorCode | "";
  setInjectCode: (code: EsimErrorCode | "") => void;
  history: HistoryItem[];
  load: (scene: MockScene, record?: boolean) => Promise<void>;
  runConfirmed: (activationCode: string) => Promise<void>;
  reproUrl: string;
};

const StoreContext = createContext<DemoStore | null>(null);
const HISTORY_KEY = "hks-demo-history";

function stamp(): string {
  return new Date().toLocaleTimeString();
}

function readHistory(): HistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

function readQuery() {
  const hash = window.location.hash.replace(/^#/, "");
  const query = hash.includes("?") ? hash.slice(hash.indexOf("?") + 1) : "";
  return new URLSearchParams(query);
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const adapter = useMemo(() => new MockEsimAdapter(), []);
  const [locale, setLocale] = useState<Locale>("zh");
  const [scene, setScene] = useState<MockScene>("ready");
  const [injectCode, setInjectCode] = useState<EsimErrorCode | "">("");
  const [history, setHistory] = useState<HistoryItem[]>(() => readHistory());
  const operation = useEsimOperation(adapter, locale);

  useEffect(() => {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    operation.setPhase((current) =>
      current.status === "failed"
        ? { ...current, error: esimError(current.error.code, locale) }
        : current,
    );
  }, [locale]);

  async function load(nextScene: MockScene, record = true) {
    adapter.setScene(nextScene);
    setScene(nextScene);
    operation.cancel();
    if (injectCode) {
      adapter.injectCode = injectCode;
      setInjectCode("");
    }
    await operation.reload();
    if (record) {
      setHistory((items) => [
        {
          id: `${Date.now()}-load`,
          at: stamp(),
          kind: "load",
          result:
            nextScene === "load-failed" || injectCode ? "failed" : "succeeded",
          errorCode:
            nextScene === "load-failed"
              ? "LOAD_FAILED"
              : injectCode || undefined,
        },
        ...items,
      ]);
    }
  }

  useEffect(() => {
    let appliedQuery: string | null = null;
    const applyQuery = () => {
      const query = readQuery();
      const serialized = query.toString();
      if (appliedQuery === serialized) {
        return;
      }
      const firstApply = appliedQuery === null;
      appliedQuery = serialized;
      if (!serialized) {
        if (firstApply) {
          void load("ready", false);
        }
        return;
      }
      const nextLocale: Locale = query.get("lang") === "en" ? "en" : "zh";
      const nextScene: MockScene =
        query.get("scene") === "empty" || query.get("scene") === "load-failed"
          ? (query.get("scene") as MockScene)
          : "ready";
      const nextCode = query.get("code");
      setLocale(nextLocale);
      setInjectCode(
        ESIM_ERROR_CODES.some((code) => code === nextCode)
          ? (nextCode as EsimErrorCode)
          : "",
      );
      if (nextCode && ESIM_ERROR_CODES.some((code) => code === nextCode)) {
        adapter.injectCode = nextCode as EsimErrorCode;
      }
      void load(nextScene, false);
    };
    applyQuery();
    window.addEventListener("hashchange", applyQuery);
    return () => window.removeEventListener("hashchange", applyQuery);
  }, []);

  async function runConfirmed(activationCode: string) {
    if (operation.phase.status !== "confirming") {
      return;
    }
    if (injectCode) {
      adapter.injectCode = injectCode;
      setInjectCode("");
    }
    const selectedName = operation.selected?.nickname;
    const result = await operation.confirm(activationCode);
    if (!result) {
      return;
    }
    setHistory((items) => [
      {
        id: `${Date.now()}-${result.kind}`,
        at: stamp(),
        kind: result.kind,
        result: result.ok ? "succeeded" : "failed",
        profileName: selectedName,
        errorCode: result.ok ? undefined : result.error.code,
        steps: result.steps,
      },
      ...items,
    ]);
  }

  const reproUrl = `${window.location.origin}${window.location.pathname}#/console?scene=${scene}&code=${injectCode}&lang=${locale}`;

  const value: DemoStore = {
    ...operation,
    locale,
    setLocale,
    scene,
    injectCode,
    setInjectCode,
    history,
    load,
    runConfirmed,
    reproUrl,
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
