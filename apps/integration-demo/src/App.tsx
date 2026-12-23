import { useEffect, useMemo } from "react";
import {
  Card,
  OperationConfirmDialog,
  OperationFeedback,
  ProfileActions,
  ProfileList,
  useEsimOperation,
} from "@hks/ui";
import { MockEsimAdapter } from "@hks/ui/mock";

export function App() {
  const adapter = useMemo(() => new MockEsimAdapter(), []);
  const esim = useEsimOperation(adapter, "zh");

  useEffect(() => {
    void esim.reload();
  }, []);

  return (
    <main style={{ maxWidth: 720, margin: "24px auto", display: "grid", gap: 16 }}>
      <h1>联调工具最小接入</h1>
      <p>这个页面从 @hks/ui 的发布产物引入组件，不走源码 alias。</p>
      <Card>
        <ProfileList
          status={esim.listStatus}
          selectedId={esim.selectedId}
          onSelect={(profile) => esim.setSelectedId(profile.id)}
          onRetry={() => void esim.reload()}
        />
      </Card>
      {esim.selected ? (
        <ProfileActions
          profile={esim.selected}
          busy={esim.phase.status === "running" || esim.phase.status === "confirming"}
          onOperate={(kind) => esim.request(kind, esim.selected?.id)}
        />
      ) : null}
      <OperationFeedback phase={esim.phase} />
      <OperationConfirmDialog
        phase={esim.phase}
        profile={esim.selected}
        onCancel={esim.cancel}
        onConfirm={() => void esim.confirm()}
      />
    </main>
  );
}
