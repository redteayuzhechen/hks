import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  OperationConfirmDialog,
  OperationFeedback,
  ProfileActions,
  ProfileList,
} from "./esim";
import {
  esimError,
  failSteps,
  parseIccid,
  parseProfileId,
  startSteps,
  type EsimProfile,
} from "./domain";

const spare: EsimProfile = {
  id: parseProfileId("p-2"),
  iccid: parseIccid("8986011234567890123"),
  nickname: "备用卡",
  provider: "中国联通",
  state: "disabled",
  active: false,
};

describe("ProfileList", () => {
  it("shows the loading label", () => {
    render(<ProfileList status={{ kind: "loading" }} />);
    expect(screen.getByText("正在加载码号列表")).toBeInTheDocument();
  });

  it("shows the empty state when there are no profiles", () => {
    render(<ProfileList status={{ kind: "ready", profiles: [] }} />);
    expect(screen.getByText("还没有码号")).toBeInTheDocument();
  });

  it("shows the error panel when loading fails", () => {
    render(
      <ProfileList status={{ kind: "error", error: esimError("LOAD_FAILED") }} />,
    );
    expect(screen.getByText("码号列表加载失败")).toBeInTheDocument();
    expect(screen.getByText("错误码 LOAD_FAILED")).toBeInTheDocument();
  });

  it("retries from the error panel", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <ProfileList
        status={{ kind: "error", error: esimError("LOAD_FAILED") }}
        onRetry={onRetry}
      />,
    );
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("lets the user select a profile", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <ProfileList
        status={{ kind: "ready", profiles: [spare] }}
        onSelect={onSelect}
      />,
    );
    await user.click(screen.getByRole("button", { name: /备用卡/ }));
    expect(onSelect).toHaveBeenCalledWith(spare);
  });
});

describe("OperationConfirmDialog", () => {
  it("confirms a switch", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <OperationConfirmDialog
        phase={{ status: "confirming", kind: "switch", profileId: spare.id }}
        profile={spare}
        onCancel={() => undefined}
        onConfirm={onConfirm}
      />,
    );
    expect(screen.getByRole("dialog", { name: "确认切换码号" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "确认切换" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("cancels without confirming", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(
      <OperationConfirmDialog
        phase={{ status: "confirming", kind: "disable", profileId: spare.id }}
        profile={spare}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

describe("ProfileActions", () => {
  it("disables switch on the active profile", () => {
    render(
      <ProfileActions
        profile={{ ...spare, state: "enabled", active: true }}
        busy={false}
        onOperate={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "切换到此卡" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "停用" })).toBeDisabled();
  });
});

describe("OperationFeedback", () => {
  it("shows the failure copy", () => {
    render(
      <OperationFeedback
        phase={{
          status: "failed",
          kind: "switch",
          error: esimError("SWITCH_BLOCKED"),
          steps: failSteps(startSteps("switch")),
        }}
      />,
    );
    expect(screen.getByText("无法切卡")).toBeInTheDocument();
    expect(screen.getByText("确认目标码号可用后重试。")).toBeInTheDocument();
    expect(screen.getByText("下发指令")).toBeInTheDocument();
    expect(screen.getByText("失败")).toBeInTheDocument();
  });

  it("shows switch progress steps while running", () => {
    render(
      <OperationFeedback
        phase={{
          status: "running",
          kind: "switch",
          steps: startSteps("switch"),
        }}
      />,
    );
    expect(screen.getByText("正在切换码号")).toBeInTheDocument();
    expect(screen.getByText("下发指令")).toBeInTheDocument();
    expect(screen.getByText("运营商鉴权")).toBeInTheDocument();
    expect(screen.getByText("切换路由")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
});
