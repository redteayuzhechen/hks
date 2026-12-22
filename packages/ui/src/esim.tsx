import { Alert, Badge, Button, Card, Dialog, EmptyState, Spinner } from "./base";
import {
  UI_COPY,
  canDisable,
  canEnable,
  canSwitch,
  operationCopy,
  profileStateLabel,
  type EsimError,
  type EsimProfile,
  type Locale,
  type OperationKind,
  type OperationPhase,
  type ProfileListStatus,
} from "./domain";

export function ProfileStatusBadge({
  profile,
  locale = "zh",
}: {
  profile: EsimProfile;
  locale?: Locale;
}) {
  const tone = profile.active ? "brand" : profile.state === "enabled" ? "ok" : "neutral";
  return <Badge tone={tone}>{profileStateLabel(profile, locale)}</Badge>;
}

export function ErrorPanel({
  error,
  locale = "zh",
  onRetry,
}: {
  error: EsimError;
  locale?: Locale;
  onRetry?: () => void;
}) {
  const copy = UI_COPY[locale];
  return (
    <Alert tone="danger" title={error.title}>
      <p>{error.detail}</p>
      <p>{error.recovery}</p>
      <p className="hks-error-code">
        {copy.errorCode} {error.code}
      </p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          {copy.retry}
        </Button>
      ) : null}
    </Alert>
  );
}

export function ProfileList({
  status,
  selectedId,
  locale = "zh",
  onSelect,
}: {
  status: ProfileListStatus;
  selectedId?: string;
  locale?: Locale;
  onSelect?: (profile: EsimProfile) => void;
}) {
  const copy = UI_COPY[locale];

  if (status.kind === "loading") {
    return (
      <Card>
        <Spinner label={copy.loadingProfiles} />
      </Card>
    );
  }

  if (status.kind === "error") {
    return <ErrorPanel error={status.error} locale={locale} />;
  }

  if (status.profiles.length === 0) {
    return <EmptyState title={copy.emptyTitle} detail={copy.emptyDetail} />;
  }

  return (
    <ul className="hks-profile-list">
      {status.profiles.map((profile) => {
        const selected = profile.id === selectedId;
        return (
          <li key={profile.id}>
            <button
              type="button"
              className={[
                "hks-profile-card",
                profile.active ? "is-active" : "",
                selected ? "is-selected" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onSelect?.(profile)}
            >
              <div className="hks-profile-head">
                <strong>{profile.nickname}</strong>
                <ProfileStatusBadge profile={profile} locale={locale} />
              </div>
              <div className="hks-profile-meta">
                <span>{profile.provider}</span>
                <code>{profile.iccid}</code>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function OperationConfirmDialog({
  phase,
  profile,
  locale = "zh",
  onCancel,
  onConfirm,
}: {
  phase: OperationPhase;
  profile?: EsimProfile;
  locale?: Locale;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const open = phase.status === "confirming";
  const kind = phase.status === "confirming" ? phase.kind : "switch";
  const copy = operationCopy(kind, locale);
  const ui = UI_COPY[locale];

  return (
    <Dialog open={open} title={copy.confirmTitle} onClose={onCancel}>
      <p>{copy.confirmBody}</p>
      {profile ? (
        <p className="hks-confirm-target">
          {ui.targetProfile}：{profile.nickname}（{profile.provider}）
        </p>
      ) : null}
      <div className="hks-dialog-actions">
        <Button variant="secondary" onClick={onCancel}>
          {ui.cancel}
        </Button>
        <Button variant={kind === "disable" ? "danger" : "primary"} onClick={onConfirm}>
          {ui.confirmPrefix}
          {copy.verb}
        </Button>
      </div>
    </Dialog>
  );
}

export function OperationFeedback({
  phase,
  locale = "zh",
}: {
  phase: OperationPhase;
  locale?: Locale;
}) {
  const ui = UI_COPY[locale];
  switch (phase.status) {
    case "idle":
    case "confirming":
      return null;
    case "running":
      return (
        <Card>
          <Spinner
            label={`${ui.runningPrefix}${operationCopy(phase.kind, locale).verb}${ui.runningSuffix}`}
          />
        </Card>
      );
    case "succeeded":
      return (
        <Alert tone="ok" title={ui.done}>
          <p>{operationCopy(phase.kind, locale).success}</p>
        </Alert>
      );
    case "failed":
      return <ErrorPanel error={phase.error} locale={locale} />;
    default: {
      const _exhaustive: never = phase;
      return _exhaustive;
    }
  }
}

export function ProfileActions({
  profile,
  busy,
  locale = "zh",
  onOperate,
}: {
  profile: EsimProfile;
  busy: boolean;
  locale?: Locale;
  onOperate: (kind: OperationKind) => void;
}) {
  const copy = UI_COPY[locale];
  return (
    <div className="hks-actions">
      <Button
        disabled={busy || !canSwitch(profile)}
        onClick={() => onOperate("switch")}
      >
        {copy.switchTo}
      </Button>
      <Button
        variant="secondary"
        disabled={busy || !canEnable(profile)}
        onClick={() => onOperate("enable")}
      >
        {copy.enable}
      </Button>
      <Button
        variant="danger"
        disabled={busy || !canDisable(profile)}
        onClick={() => onOperate("disable")}
      >
        {copy.disable}
      </Button>
    </div>
  );
}
