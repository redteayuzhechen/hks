import { Alert, Badge, Button, Card, Dialog, EmptyState, Spinner } from "./base";
import {
  OPERATION_COPY,
  canDisable,
  canEnable,
  canSwitch,
  profileStateLabel,
  type EsimError,
  type EsimProfile,
  type OperationKind,
  type OperationPhase,
  type ProfileListStatus,
} from "./domain";

export function ProfileStatusBadge({ profile }: { profile: EsimProfile }) {
  const tone = profile.active ? "brand" : profile.state === "enabled" ? "ok" : "neutral";
  return <Badge tone={tone}>{profileStateLabel(profile)}</Badge>;
}

export function ErrorPanel({
  error,
  onRetry,
}: {
  error: EsimError;
  onRetry?: () => void;
}) {
  return (
    <Alert tone="danger" title={error.title}>
      <p>{error.detail}</p>
      <p>{error.recovery}</p>
      <p className="hks-error-code">错误码 {error.code}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          重试
        </Button>
      ) : null}
    </Alert>
  );
}

export function ProfileList({
  status,
  selectedId,
  onSelect,
}: {
  status: ProfileListStatus;
  selectedId?: string;
  onSelect?: (profile: EsimProfile) => void;
}) {
  if (status.kind === "loading") {
    return (
      <Card>
        <Spinner label="正在加载码号列表" />
      </Card>
    );
  }

  if (status.kind === "error") {
    return <ErrorPanel error={status.error} />;
  }

  if (status.profiles.length === 0) {
    return (
      <EmptyState
        title="还没有码号"
        detail="当前设备上没有可管理的 eSIM 码号。下载一张码号后会出现在这里。"
      />
    );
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
                <ProfileStatusBadge profile={profile} />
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
  onCancel,
  onConfirm,
}: {
  phase: OperationPhase;
  profile?: EsimProfile;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const open = phase.status === "confirming";
  const kind = phase.status === "confirming" ? phase.kind : "switch";
  const copy = OPERATION_COPY[kind];

  return (
    <Dialog open={open} title={copy.confirmTitle} onClose={onCancel}>
      <p>{copy.confirmBody}</p>
      {profile ? (
        <p className="hks-confirm-target">
          目标码号：{profile.nickname}（{profile.provider}）
        </p>
      ) : null}
      <div className="hks-dialog-actions">
        <Button variant="secondary" onClick={onCancel}>
          取消
        </Button>
        <Button variant={kind === "disable" ? "danger" : "primary"} onClick={onConfirm}>
          确认{copy.verb}
        </Button>
      </div>
    </Dialog>
  );
}

export function OperationFeedback({ phase }: { phase: OperationPhase }) {
  switch (phase.status) {
    case "idle":
    case "confirming":
      return null;
    case "running":
      return (
        <Card>
          <Spinner label={`正在${OPERATION_COPY[phase.kind].verb}码号`} />
        </Card>
      );
    case "succeeded":
      return (
        <Alert tone="ok" title="操作完成">
          <p>{OPERATION_COPY[phase.kind].success}</p>
        </Alert>
      );
    case "failed":
      return <ErrorPanel error={phase.error} />;
    default: {
      const _exhaustive: never = phase;
      return _exhaustive;
    }
  }
}

export function ProfileActions({
  profile,
  busy,
  onOperate,
}: {
  profile: EsimProfile;
  busy: boolean;
  onOperate: (kind: OperationKind) => void;
}) {
  return (
    <div className="hks-actions">
      <Button
        disabled={busy || !canSwitch(profile)}
        onClick={() => onOperate("switch")}
      >
        切换到此卡
      </Button>
      <Button
        variant="secondary"
        disabled={busy || !canEnable(profile)}
        onClick={() => onOperate("enable")}
      >
        启用
      </Button>
      <Button
        variant="danger"
        disabled={busy || !canDisable(profile)}
        onClick={() => onOperate("disable")}
      >
        停用
      </Button>
    </div>
  );
}
