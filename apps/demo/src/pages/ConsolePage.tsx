import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  OperationConfirmDialog,
  OperationFeedback,
  ProfileActions,
  ProfileList,
  TextField,
  isActivationCode,
  parseEsimError,
  type EsimProfile,
  type OperationKind,
  type OperationPhase,
  type ProfileListStatus,
} from "@hks/ui";
import { MockEsimSdk, type DemoScene } from "../mockSdk";

export function ConsolePage() {
  const sdk = useMemo(() => new MockEsimSdk("ready"), []);
  const [scene, setScene] = useState<DemoScene>("ready");
  const [listStatus, setListStatus] = useState<ProfileListStatus>({
    kind: "loading",
  });
  const [selectedId, setSelectedId] = useState<string>();
  const [phase, setPhase] = useState<OperationPhase>({ status: "idle" });
  const [activationCode, setActivationCode] = useState("DEMO-CODE-01");
  const [codeError, setCodeError] = useState<string>();
  const [failNext, setFailNext] = useState(false);

  const selected =
    listStatus.kind === "ready"
      ? listStatus.profiles.find((profile) => profile.id === selectedId)
      : undefined;

  async function load(nextScene: DemoScene) {
    sdk.setScene(nextScene);
    setScene(nextScene);
    setListStatus({ kind: "loading" });
    setPhase({ status: "idle" });
    try {
      const profiles = await sdk.listProfiles();
      setListStatus({ kind: "ready", profiles });
      setSelectedId(profiles.find((profile) => profile.active)?.id ?? profiles[0]?.id);
    } catch (error) {
      setListStatus({ kind: "error", error: parseEsimError(error) });
    }
  }

  useEffect(() => {
    void load("ready");
  }, []);

  function request(kind: OperationKind, profile?: EsimProfile) {
    setPhase({ status: "confirming", kind, profileId: profile?.id });
  }

  async function confirm() {
    if (phase.status !== "confirming") {
      return;
    }
    const { kind, profileId } = phase;
    setPhase({ status: "running", kind, profileId });
    sdk.failNext = failNext;
    setFailNext(false);
    try {
      let profiles: EsimProfile[];
      if (kind === "download") {
        profiles = await sdk.download(activationCode);
      } else if (!profileId) {
        throw parseEsimError("PROFILE_NOT_FOUND");
      } else if (kind === "enable") {
        profiles = await sdk.enable(profileId);
      } else if (kind === "disable") {
        profiles = await sdk.disable(profileId);
      } else {
        profiles = await sdk.switchTo(profileId);
      }
      setListStatus({ kind: "ready", profiles });
      setPhase({ status: "succeeded", kind });
    } catch (error) {
      setPhase({ status: "failed", kind, error: parseEsimError(error) });
    }
  }

  function requestDownload() {
    if (!isActivationCode(activationCode)) {
      setCodeError("激活码需为 8 到 64 位字母、数字或连字符。");
      return;
    }
    setCodeError(undefined);
    request("download");
  }

  const busy = phase.status === "running" || phase.status === "confirming";

  return (
    <div className="demo-grid">
      <Card>
        <div className="demo-toolbar">
          <h2>码号列表</h2>
          <div className="demo-scene">
            <Button
              variant={scene === "ready" ? "primary" : "secondary"}
              onClick={() => void load("ready")}
            >
              正常列表
            </Button>
            <Button
              variant={scene === "empty" ? "primary" : "secondary"}
              onClick={() => void load("empty")}
            >
              空列表
            </Button>
            <Button
              variant={scene === "load-failed" ? "primary" : "secondary"}
              onClick={() => void load("load-failed")}
            >
              加载失败
            </Button>
          </div>
        </div>
        <ProfileList
          status={listStatus}
          selectedId={selectedId}
          onSelect={(profile) => setSelectedId(profile.id)}
        />
      </Card>

      <div className="demo-side">
        <Card>
          <h2>当前操作</h2>
          {selected ? (
            <>
              <p className="demo-selected">
                {selected.nickname} · {selected.provider}
              </p>
              <ProfileActions
                profile={selected}
                busy={busy}
                onOperate={(kind) => request(kind, selected)}
              />
            </>
          ) : (
            <p>先选择一张码号。</p>
          )}
        </Card>

        <Card>
          <h2>下载码号</h2>
          <TextField
            label="激活码"
            value={activationCode}
            error={codeError}
            onChange={(event) => {
              setActivationCode(event.target.value);
              setCodeError(undefined);
            }}
          />
          <div className="demo-download">
            <Button disabled={busy} onClick={requestDownload}>
              下载
            </Button>
          </div>
        </Card>

        <Card>
          <h2>支持复现</h2>
          <label className="demo-check">
            <input
              type="checkbox"
              checked={failNext}
              onChange={(event) => setFailNext(event.target.checked)}
            />
            下次操作失败
          </label>
          <p>打开后执行一次操作，可稳定看到网络失败反馈。</p>
        </Card>

        <OperationFeedback phase={phase} />
      </div>

      <OperationConfirmDialog
        phase={phase}
        profile={selected}
        onCancel={() => setPhase({ status: "idle" })}
        onConfirm={() => void confirm()}
      />
    </div>
  );
}
