import type { Locale } from "@hks/ui";

export function kindLabel(kind: string, locale: Locale): string {
  const zh: Record<string, string> = {
    load: "加载",
    enable: "启用",
    disable: "停用",
    switch: "切换",
    download: "下载",
  };
  const en: Record<string, string> = {
    load: "Load",
    enable: "Enable",
    disable: "Disable",
    switch: "Switch",
    download: "Download",
  };
  return (locale === "zh" ? zh : en)[kind] ?? kind;
}

export const DEMO_COPY: Record<
  Locale,
  {
    product: string;
    subtitle: string;
    role: string;
    overview: string;
    console: string;
    catalog: string;
    history: string;
    integration: string;
    assistant: string;
    ask: string;
    send: string;
    total: string;
    active: string;
    enabled: string;
    disabled: string;
    risks: string;
    noRisk: string;
    noActive: string;
    lastFailed: string;
    recent: string;
    emptyHistory: string;
    succeeded: string;
    failed: string;
    running: string;
    profiles: string;
    actions: string;
    download: string;
    activation: string;
    activationHint: string;
    support: string;
    inject: string;
    noInject: string;
    injectHint: string;
    copyLink: string;
    copied: string;
    ready: string;
    empty: string;
    loadFailed: string;
    pickProfile: string;
    integrateTitle: string;
    integrateLead: string;
    historyTitle: string;
    overviewTitle: string;
    online: string;
    offline: string;
    profileEnabled: string;
    currentIccid: string;
    profileCount: string;
    currentProfile: string;
    failNext: string;
    failArmed: string;
    recentTasks: string;
    recentHint: string;
    noSteps: string;
  }
> = {
  zh: {
    product: "HKS UI",
    subtitle: "eSIM Monitor 标准 Demo",
    role: "支持工程师",
    overview: "总览",
    console: "控制台",
    catalog: "组件目录",
    history: "操作记录",
    integration: "接入说明",
    assistant: "产品助手",
    ask: "询问组件、错误码或复现步骤",
    send: "提问",
    total: "码号总数",
    active: "当前在用",
    enabled: "已启用",
    disabled: "已停用",
    risks: "当前风险",
    noRisk: "没有待处理风险。",
    noActive: "当前没有在用卡。",
    lastFailed: "最近一次操作失败",
    recent: "最近操作",
    emptyHistory: "还没有操作记录。完成一次切卡后，结果会出现在这里。",
    succeeded: "成功",
    failed: "失败",
    running: "进行中",
    profiles: "码号列表",
    actions: "当前操作",
    download: "下载码号",
    activation: "激活码",
    activationHint: "请输入 LPA 激活码，例如 LPA:1$smdp.example.com$HKS-DEMO-01。",
    support: "支持复现",
    inject: "注入错误码",
    noInject: "不注入",
    injectHint: "打开后，下一次加载或操作会在中途失败一次，进度会停在失败步骤。",
    copyLink: "复制复现链接",
    copied: "已复制",
    ready: "正常列表",
    empty: "空列表",
    loadFailed: "加载失败",
    pickProfile: "先选择一张码号。",
    integrateTitle: "接入说明",
    integrateLead: "宿主负责调用 SDK。组件只接收数据和回调。",
    historyTitle: "操作记录",
    overviewTitle: "运行总览",
    online: "在线",
    offline: "离线",
    profileEnabled: "码号已启用",
    currentIccid: "启用 ICCID",
    profileCount: "业务码号",
    currentProfile: "当前码号信息",
    failNext: "下次操作失败",
    failArmed: "已准备失败一次",
    recentTasks: "最近任务",
    recentHint: "不用离开控制台就能看到进行中、成功和失败。",
    noSteps: "这次操作没有步骤明细。",
  },
  en: {
    product: "HKS UI",
    subtitle: "eSIM Monitor standard demo",
    role: "Support engineer",
    overview: "Overview",
    console: "Console",
    catalog: "Catalog",
    history: "History",
    integration: "Integration",
    assistant: "Product assistant",
    ask: "Ask about components, error codes, or repro steps",
    send: "Ask",
    total: "Profiles",
    active: "Active",
    enabled: "Enabled",
    disabled: "Disabled",
    risks: "Current risks",
    noRisk: "No open risks.",
    noActive: "No profile is active.",
    lastFailed: "The last operation failed",
    recent: "Recent operations",
    emptyHistory: "No operations yet. Switch a profile and the result will show here.",
    succeeded: "Succeeded",
    failed: "Failed",
    running: "In progress",
    profiles: "Profiles",
    actions: "Current action",
    download: "Download profile",
    activation: "Activation code",
    activationHint: "Enter an LPA activation code, for example LPA:1$smdp.example.com$HKS-DEMO-01.",
    support: "Support repro",
    inject: "Inject error code",
    noInject: "No injection",
    injectHint: "When armed, the next load or operation fails mid-way and the progress stops on the failed step.",
    copyLink: "Copy repro link",
    copied: "Copied",
    ready: "Normal list",
    empty: "Empty list",
    loadFailed: "Load failed",
    pickProfile: "Select a profile first.",
    integrateTitle: "Integration",
    integrateLead: "The host calls the SDK. Components only receive data and callbacks.",
    historyTitle: "Operation history",
    overviewTitle: "Runtime overview",
    online: "Online",
    offline: "Offline",
    profileEnabled: "Profile enabled",
    currentIccid: "Active ICCID",
    profileCount: "Profiles",
    currentProfile: "Current profile",
    failNext: "Fail the next operation",
    failArmed: "Next operation will fail",
    recentTasks: "Recent tasks",
    recentHint: "In-progress, success, and failure stay on this page.",
    noSteps: "This operation has no step detail.",
  },
};
