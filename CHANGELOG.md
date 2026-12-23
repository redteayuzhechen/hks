# Changelog

## 0.4.0

- 切卡、启用、停用和下载会按步骤显示进度，失败时停在当前步骤。
- 控制台内嵌最近任务，进行中、成功和失败都留在同一页。
- 支持复现增加“下次操作失败”，方便看到非成功结果。
- Demo 布局参考现有设备详情页：设备头、当前码号和任务记录。

## 0.3.0

- 修复切页导致语言和码号状态重置。
- 主色退回暂定深红，危险按钮保持描边。
- 操作文案和 UI 文案移到 `@hks/contract/copy.json`。
- 错误注入改为只生效一次。
- `MockEsimAdapter` 改到 `@hks/ui/mock`。
- 补上 TextField 的 `aria-describedby`，并更新验收用例。

## 0.2.0

- 错误码和中英文案改到 `@hks/contract/errors.json`。
- 激活码校验改为 LPA 格式。
- 增加 `EsimSdkAdapter`、`useEsimOperation` 和 `MockEsimAdapter`。
- 增加第二个消费方 `apps/integration-demo`，从构建产物接入。
- 标准 Demo 支持错误码注入、复现链接和历史持久化。
- `ProfileList` 错误态可重试。Dialog 补了焦点管理。

## 0.1.0

- 第一版 Web 组件库、设计令牌和标准 Demo。
