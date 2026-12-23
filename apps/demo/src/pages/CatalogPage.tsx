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
  UI_COPY,
  esimError,
  failSteps,
  parseIccid,
  parseProfileId,
  startSteps,
  completeSteps,
  type EsimProfile,
} from "@hks/ui";
import { useDemoStore } from "../store";

const sample: EsimProfile = {
  id: parseProfileId("catalog-1"),
  iccid: parseIccid("8986001234567890123"),
  nickname: "工作卡",
  provider: "中国移动",
  state: "enabled",
  active: true,
};

export function CatalogPage() {
  const { locale } = useDemoStore();
  const ui = UI_COPY[locale];
  const [open, setOpen] = useState(false);
  const zh = locale === "zh";

  return (
    <div className="catalog">
      <Card>
        <h2>{zh ? "按钮" : "Buttons"}</h2>
        <div className="catalog-row">
          <Button>{zh ? "主按钮" : "Primary"}</Button>
          <Button variant="secondary">{zh ? "次按钮" : "Secondary"}</Button>
          <Button variant="danger">{zh ? "危险操作" : "Danger"}</Button>
          <Button variant="ghost">{zh ? "幽灵按钮" : "Ghost"}</Button>
          <Button disabled>{zh ? "不可用" : "Disabled"}</Button>
        </div>
      </Card>

      <Card>
        <h2>{zh ? "徽章与状态" : "Badges and status"}</h2>
        <div className="catalog-row">
          <Badge>{zh ? "默认" : "Default"}</Badge>
          <Badge tone="ok">{zh ? "成功" : "Success"}</Badge>
          <Badge tone="warn">{zh ? "警告" : "Warning"}</Badge>
          <Badge tone="danger">{zh ? "失败" : "Failure"}</Badge>
          <ProfileStatusBadge profile={sample} locale={locale} />
        </div>
      </Card>

      <Card>
        <h2>{zh ? "输入与反馈" : "Input and feedback"}</h2>
        <TextField
          label={zh ? "激活码" : "Activation code"}
          defaultValue="LPA:1$smdp.example.com$HKS-DEMO-01"
        />
        <div className="catalog-stack">
          <Spinner label={zh ? "加载中" : "Loading"} />
          <Alert tone="ok" title={ui.done}>
            {zh ? "码号已启用。" : "Profile enabled."}
          </Alert>
          <ErrorPanel error={esimError("NETWORK", locale)} locale={locale} />
          <EmptyState title={ui.emptyTitle} detail={ui.emptyDetail} />
        </div>
      </Card>

      <Card>
        <h2>{zh ? "码号列表状态" : "Profile list states"}</h2>
        <div className="catalog-stack">
          <ProfileList status={{ kind: "loading" }} locale={locale} />
          <ProfileList status={{ kind: "ready", profiles: [sample] }} locale={locale} />
          <ProfileList status={{ kind: "ready", profiles: [] }} locale={locale} />
        </div>
      </Card>

      <Card>
        <h2>{zh ? "操作反馈" : "Operation feedback"}</h2>
        <div className="catalog-stack">
          <OperationFeedback
            phase={{
              status: "running",
              kind: "switch",
              steps: startSteps("switch").map((step, index) =>
                index === 0
                  ? { ...step, status: "done" }
                  : index === 1
                    ? { ...step, status: "running" }
                    : step,
              ),
            }}
            locale={locale}
          />
          <OperationFeedback
            phase={{
              status: "succeeded",
              kind: "enable",
              steps: completeSteps(startSteps("enable")),
            }}
            locale={locale}
          />
          <OperationFeedback
            locale={locale}
            phase={{
              status: "failed",
              kind: "download",
              error: esimError("DOWNLOAD_REJECTED", locale),
              steps: failSteps(startSteps("download")),
            }}
          />
        </div>
      </Card>

      <Card>
        <h2>{zh ? "弹窗" : "Dialog"}</h2>
        <Button onClick={() => setOpen(true)}>
          {zh ? "打开确认弹窗" : "Open confirm dialog"}
        </Button>
        <Dialog
          open={open}
          title={zh ? "确认切换码号" : "Switch to this profile?"}
          onClose={() => setOpen(false)}
        >
          <p>
            {zh
              ? "切换后，当前在用卡会停用，目标码号会成为在用卡。"
              : "The current profile will be disabled, and the target profile will become active."}
          </p>
          <div className="catalog-row">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {ui.cancel}
            </Button>
            <Button onClick={() => setOpen(false)}>
              {ui.confirmPrefix}
              {zh ? "切换" : "Switch"}
            </Button>
          </div>
        </Dialog>
      </Card>
    </div>
  );
}
