import { useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  ErrorPanel,
  OperationFeedback,
  ProfileList,
  ProfileStatusBadge,
  Spinner,
  TextField,
  esimError,
  parseIccid,
  parseProfileId,
  type EsimProfile,
} from "@hks/ui";

const sample: EsimProfile = {
  id: parseProfileId("catalog-1"),
  iccid: parseIccid("8986001234567890123"),
  nickname: "工作卡",
  provider: "中国移动",
  state: "enabled",
  active: true,
};

export function CatalogPage() {
  const [open, setOpen] = useState(false);

  return (
    <div className="catalog">
      <Card>
        <h2>按钮</h2>
        <div className="catalog-row">
          <Button>主按钮</Button>
          <Button variant="secondary">次按钮</Button>
          <Button variant="danger">危险操作</Button>
          <Button variant="ghost">幽灵按钮</Button>
          <Button disabled>不可用</Button>
        </div>
      </Card>

      <Card>
        <h2>徽章与状态</h2>
        <div className="catalog-row">
          <Badge>默认</Badge>
          <Badge tone="ok">成功</Badge>
          <Badge tone="warn">警告</Badge>
          <Badge tone="danger">失败</Badge>
          <ProfileStatusBadge profile={sample} />
        </div>
      </Card>

      <Card>
        <h2>输入与反馈</h2>
        <TextField label="激活码" defaultValue="DEMO-CODE-01" />
        <div className="catalog-stack">
          <Spinner />
          <Alert tone="ok" title="操作完成">
            码号已启用。
          </Alert>
          <ErrorPanel error={esimError("NETWORK")} />
          <EmptyState title="还没有码号" detail="下载一张码号后会出现在这里。" />
        </div>
      </Card>

      <Card>
        <h2>码号列表状态</h2>
        <div className="catalog-stack">
          <ProfileList status={{ kind: "loading" }} />
          <ProfileList status={{ kind: "ready", profiles: [sample] }} />
          <ProfileList status={{ kind: "ready", profiles: [] }} />
        </div>
      </Card>

      <Card>
        <h2>操作反馈</h2>
        <div className="catalog-stack">
          <OperationFeedback phase={{ status: "running", kind: "switch" }} />
          <OperationFeedback phase={{ status: "succeeded", kind: "enable" }} />
          <OperationFeedback
            phase={{
              status: "failed",
              kind: "download",
              error: esimError("DOWNLOAD_REJECTED"),
            }}
          />
        </div>
      </Card>

      <Card>
        <h2>弹窗</h2>
        <Button onClick={() => setOpen(true)}>打开确认弹窗</Button>
        <Dialog open={open} title="确认切换码号" onClose={() => setOpen(false)}>
          <p>切换后，当前在用卡会停用，目标码号会成为在用卡。</p>
          <div className="catalog-row">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button onClick={() => setOpen(false)}>确认切换</Button>
          </div>
        </Dialog>
      </Card>
    </div>
  );
}