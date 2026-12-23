import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  ESIM_ERROR_CODES,
  OperationConfirmDialog,
  OperationFeedback,
  ProfileActions,
  ProfileList,
  ProfileStatusBadge,
  TextField,
  isActivationCode,
  stepLabel,
  stepStatusLabel,
  type EsimErrorCode,
  type OperationKind,
} from "@hks/ui";
import { DEMO_COPY, kindLabel } from "../i18n";
import { useDemoStore } from "../store";

const SAMPLE_LPA = "LPA:1$smdp.example.com$HKS-DEMO-01";
const DEVICE = {
  nameZh: "模拟车机",
  nameEn: "Demo vehicle",
  eid: "89086012345678901234567890123456",
  imei: "868792031850731",
};

export function ConsolePage() {
  const store = useDemoStore();
  const copy = DEMO_COPY[store.locale];
  const [activationCode, setActivationCode] = useState(SAMPLE_LPA);
  const [codeError, setCodeError] = useState<string>();
  const [copied, setCopied] = useState(false);

  function request(kind: OperationKind) {
    store.request(kind, store.selected?.id);
  }

  function requestDownload() {
    if (!isActivationCode(activationCode) && store.injectCode !== "INVALID_ACTIVATION_CODE") {
      setCodeError(copy.activationHint);
      return;
    }
    setCodeError(undefined);
    store.request("download");
  }

  async function copyLink() {
    await navigator.clipboard.writeText(store.reproUrl);
    setCopied(true);
  }

  const busy =
    store.phase.status === "running" || store.phase.status === "confirming";
  const profiles =
    store.listStatus.kind === "ready" ? store.listStatus.profiles : [];
  const active = profiles.find((profile) => profile.active);
  const online = store.listStatus.kind !== "error";
  const busyId =
    store.phase.status === "running" ? store.phase.profileId : undefined;
  const liveSteps =
    store.phase.status === "running" ||
    store.phase.status === "succeeded" ||
    store.phase.status === "failed"
      ? store.phase.steps
      : undefined;

  return (
    <div className="console">
      <Card className="device-head">
        <div className="device-head-top">
          <div>
            <div className="device-title">
              <h2>{store.locale === "zh" ? DEVICE.nameZh : DEVICE.nameEn}</h2>
              <Badge tone={online ? "ok" : "danger"}>
                {online ? copy.online : copy.offline}
              </Badge>
              {active ? (
                <Badge tone="ok">{copy.profileEnabled}</Badge>
              ) : (
                <Badge>{copy.noActive}</Badge>
              )}
            </div>
            <p className="device-eid">
              EID {DEVICE.eid}
            </p>
          </div>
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
        <dl className="device-meta">
          <div>
            <dt>IMEI</dt>
            <dd>{DEVICE.imei}</dd>
          </div>
          <div>
            <dt>{copy.currentIccid}</dt>
            <dd>{active?.iccid ?? "—"}</dd>
          </div>
          <div>
            <dt>{copy.profileCount}</dt>
            <dd>{store.listStatus.kind === "ready" ? profiles.length : "—"}</dd>
          </div>
          <div>
            <dt>{copy.active}</dt>
            <dd>{active ? `${active.nickname} · ${active.provider}` : "—"}</dd>
          </div>
        </dl>
      </Card>

      <div className="demo-grid">
        <div className="demo-side">
          <Card>
            <div className="demo-toolbar">
              <h2>{copy.profiles}</h2>
            </div>
            <ProfileList
              status={store.listStatus}
              selectedId={store.selectedId}
              locale={store.locale}
              busyId={busyId}
              onSelect={(profile) => store.setSelectedId(profile.id)}
              onRetry={() => void store.load(store.scene)}
            />
          </Card>

          <Card>
            <div className="demo-toolbar">
              <h2>{copy.recentTasks}</h2>
              <span className="muted">{copy.recentHint}</span>
            </div>
            {store.phase.status === "running" ? (
              <div className="activity-row is-live">
                <div>
                  <strong>
                    {kindLabel(store.phase.kind, store.locale)}
                    {store.selected ? ` · ${store.selected.nickname}` : ""}
                  </strong>
                  <p>
                    {liveSteps
                      ?.filter((step) => step.status === "running")
                      .map((step) => stepLabel(step.id, store.locale))
                      .join(" · ")}
                  </p>
                </div>
                <Badge tone="warn">{copy.running}</Badge>
              </div>
            ) : null}
            {store.history.length === 0 && store.phase.status !== "running" ? (
              <p className="muted">{copy.emptyHistory}</p>
            ) : (
              <ul className="activity-list">
                {store.history.slice(0, 6).map((item) => (
                  <li key={item.id}>
                    <details>
                      <summary className="activity-row">
                        <div>
                          <strong>
                            {kindLabel(item.kind, store.locale)}
                            {item.profileName ? ` · ${item.profileName}` : ""}
                          </strong>
                          <p>
                            {item.at}
                            {item.errorCode ? ` · ${item.errorCode}` : ""}
                          </p>
                        </div>
                        <Badge tone={item.result === "succeeded" ? "ok" : "danger"}>
                          {item.result === "succeeded" ? copy.succeeded : copy.failed}
                        </Badge>
                      </summary>
                      {item.steps && item.steps.length > 0 ? (
                        <ol className="activity-steps">
                          {item.steps.map((step) => (
                            <li key={step.id}>
                              {stepLabel(step.id, store.locale)} ·{" "}
                              {stepStatusLabel(step.status, store.locale)}
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="muted">{copy.noSteps}</p>
                      )}
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="demo-side">
          <Card>
            <h2>{copy.currentProfile}</h2>
            {store.selected ? (
              <>
                <div className="profile-summary">
                  <div>
                    <strong>{store.selected.nickname}</strong>
                    <p>
                      {store.selected.provider} · {store.selected.iccid}
                    </p>
                  </div>
                  <ProfileStatusBadge
                    profile={store.selected}
                    locale={store.locale}
                  />
                </div>
                <ProfileActions
                  profile={store.selected}
                  busy={busy}
                  locale={store.locale}
                  onOperate={request}
                />
              </>
            ) : (
              <p>{copy.pickProfile}</p>
            )}
          </Card>

          <OperationFeedback
            phase={store.phase}
            locale={store.locale}
            onRetry={() => {
              if (store.phase.status === "failed") {
                store.request(store.phase.kind, store.selected?.id);
              }
            }}
          />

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
            <div className="demo-download">
              <Button
                variant={store.injectCode ? "primary" : "secondary"}
                onClick={() =>
                  store.setInjectCode(store.injectCode ? "" : "NETWORK")
                }
              >
                {store.injectCode ? copy.failArmed : copy.failNext}
              </Button>
            </div>
            <label className="demo-field">
              <span>{copy.inject}</span>
              <select
                value={store.injectCode}
                onChange={(event) =>
                  store.setInjectCode(event.target.value as EsimErrorCode | "")
                }
              >
                <option value="">{copy.noInject}</option>
                {ESIM_ERROR_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            <p>{copy.injectHint}</p>
            <div className="demo-download">
              <Button variant="secondary" onClick={() => void copyLink()}>
                {copied ? copy.copied : copy.copyLink}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <OperationConfirmDialog
        phase={store.phase}
        profile={store.selected}
        locale={store.locale}
        onCancel={store.cancel}
        onConfirm={() => void store.runConfirmed(activationCode)}
      />
    </div>
  );
}
