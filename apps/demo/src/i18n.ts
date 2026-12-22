import type { Locale } from "@hks/ui";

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
    profiles: string;
    actions: string;
    download: string;
    activation: string;
    activationHint: string;
    support: string;
    failNext: string;
    failNextHint: string;
    ready: string;
    empty: string;
    loadFailed: string;
    pickProfile: string;
    integrateTitle: string;
    integrateLead: string;
    historyTitle: string;
    overviewTitle: string;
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
    emptyHistory: "还没有操作记录。",
    succeeded: "成功",
    failed: "失败",
    profiles: "码号列表",
    actions: "当前操作",
    download: "下载码号",
    activation: "激活码",
    activationHint: "激活码需为 8 到 64 位字母、数字或连字符。",
    support: "支持复现",
    failNext: "下次操作失败",
    failNextHint: "打开后执行一次操作，可稳定看到网络失败反馈。",
    ready: "正常列表",
    empty: "空列表",
    loadFailed: "加载失败",
    pickProfile: "先选择一张码号。",
    integrateTitle: "接入说明",
    integrateLead: "宿主负责调用 SDK。组件只接收数据和回调。",
    historyTitle: "操作记录",
    overviewTitle: "运行总览",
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
    emptyHistory: "No operations yet.",
    succeeded: "Succeeded",
    failed: "Failed",
    profiles: "Profiles",
    actions: "Current action",
    download: "Download profile",
    activation: "Activation code",
    activationHint: "Use 8 to 64 letters, digits, or hyphens.",
    support: "Support repro",
    failNext: "Fail the next operation",
    failNextHint: "Turn this on, then run one operation to reproduce a network failure.",
    ready: "Normal list",
    empty: "Empty list",
    loadFailed: "Load failed",
    pickProfile: "Select a profile first.",
    integrateTitle: "Integration",
    integrateLead: "The host calls the SDK. Components only receive data and callbacks.",
    historyTitle: "Operation history",
    overviewTitle: "Runtime overview",
  },
};
