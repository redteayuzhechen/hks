import { useState } from "react";
import {
  Button,
  Card,
  OperationConfirmDialog,
  OperationFeedback,
  ProfileActions,
  ProfileList,
  TextField,
  isActivationCode,
  type OperationKind,
} from "@hks/ui";
import { DEMO_COPY } from "../i18n";
import { useDemoStore } from "../store";

export function ConsolePage() {
  const store = useDemoStore();
  const copy = DEMO_COPY[store.locale];
  const [activationCode, setActivationCode] = useState("DEMO-CODE-01");
  const [codeError, setCodeError] = useState<string>();

  const selected =
    store.listStatus.kind === "ready"
      ? store.listStatus.profiles.find((profile) => profile.id === store.selectedId)
      : undefined;

  function request(kind: OperationKind) {
    setPhaseConfirm(kind);
  }

  function setPhaseConfirm(kind: OperationKind) {
    store.setPhase({
      status: "confirming",
      kind,
      profileId: kind === "download" ? undefined : selected?.id,
    });
  }

  function requestDownload() {
    if (!isActivationCode(activationCode)) {
      setCodeError(copy.activationHint);
      return;
    }
    setCodeError(undefined);
    setPhaseConfirm("download");
  }

  const busy =
    store.phase.status === "running" || store.phase.status === "confirming";

  return (
    <div className="demo-grid">
      <Card>
        <div className="demo-toolbar">
          <h2>{copy.profiles}</h2>
          <div className="demo-scene">
            <Button
              variant={store.scene === "ready" ? "primary" : "secondary"}
              onClick={() => void store.load("ready")}
            >
              {copy.ready}
            </Button>
            <Button
              variant={store.scene === "empty" ? "primary" : "secondary"}
              onClick={() => void store.load("empty")}
            >
              {copy.empty}
            </Button>
            <Button
              variant={store.scene === "load-failed" ? "primary" : "secondary"}
              onClick={() => void store.load("load-failed")}
            >
              {copy.loadFailed}
            </Button>
          </div>
        </div>
        <ProfileList
          status={store.listStatus}
          selectedId={store.selectedId}
          locale={store.locale}
          onSelect={(profile) => store.setSelectedId(profile.id)}
        />
      </Card>

      <div className="demo-side">
        <Card>
          <h2>{copy.actions}</h2>
          {selected ? (
            <>
              <p className="demo-selected">
                {selected.nickname} · {selected.provider}
              </p>
              <ProfileActions
                profile={selected}
                busy={busy}
                locale={store.locale}
                onOperate={request}
              />
            </>
          ) : (
            <p>{copy.pickProfile}</p>
          )}
        </Card>

        <Card>
          <h2>{copy.download}</h2>
          <TextField
            label={copy.activation}
            value={activationCode}
            error={codeError}
            onChange={(event) => {
              setActivationCode(event.target.value);
              setCodeError(undefined);
            }}
          />
          <div className="demo-download">
            <Button disabled={busy} onClick={requestDownload}>
              {store.locale === "zh" ? "下载" : "Download"}
            </Button>
          </div>
        </Card>

        <Card>
          <h2>{copy.support}</h2>
          <label className="demo-check">
            <input
              type="checkbox"
              checked={store.failNext}
              onChange={(event) => store.setFailNext(event.target.checked)}
            />
            {copy.failNext}
          </label>
          <p>{copy.failNextHint}</p>
        </Card>

        <OperationFeedback phase={store.phase} locale={store.locale} />
      </div>

      <OperationConfirmDialog
        phase={store.phase}
        profile={selected}
        locale={store.locale}
        onCancel={() => store.setPhase({ status: "idle" })}
        onConfirm={() => void store.runConfirmed(activationCode)}
      />
    </div>
  );
}
