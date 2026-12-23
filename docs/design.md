# 设计

## 两种形状

形状 A：React 组件库，外加独立令牌包和 Demo。

形状 B：无框架 Web Components，任何宿主直接插入自定义标签。

选 A。第一版的用户是内部 Demo 和管理端，React 能更快把确认、加载、失败反馈做完整。令牌、错误码、文案放在不依赖 React 的模块里，形状 B 以后可以复用这些数据。

## 模块

```
packages/tokens     颜色、间距、字体、圆角
packages/contract   错误码和文案合同
packages/ui         组件、adapter、headless hook
apps/demo           标准 Demo
apps/integration-demo  第二个消费方
```

`@hks/ui` 不调用 SDK。它只接收数据和回调。网络、AIDL、OpenAPI 留在宿主里。

## 领域类型

码号：

- `id`：品牌类型 `ProfileId`
- `iccid`：展示用卡号
- `nickname`：显示名
- `provider`：运营商
- `state`：`enabled` 或 `disabled`
- `active`：是否为当前在用卡

操作：

- `enable`
- `disable`
- `switch`
- `download`

操作过程用判别联合，不用多个布尔值：

- `idle`
- `confirming`
- `running`，并带上当前步骤列表
- `succeeded`，步骤全部完成
- `failed`，失败步骤标出

切卡步骤是：下发指令、运营商鉴权、写卡激活、切换路由、刷新列表。宿主通过 adapter 的 `progress.report` 推进步骤。

错误码是封闭集合。每个错误码对应标题、说明、处理建议。

## 组件

基础组件：`Button`、`Dialog`、`Badge`、`Spinner`、`Alert`、`EmptyState`、`Card`、`TextField`。

业务组件：`ProfileStatusBadge`、`ProfileList`、`OperationConfirmDialog`、`OperationFeedback`、`ErrorPanel`。

`OperationFeedback` 在运行中展示步骤进度。成功或失败后仍保留步骤结果，方便看出停在哪一步。

`ProfileList` 自己处理加载、空态、错误、列表四种展示。调用方只传数据和状态。

## Demo 状态

控制台持有码号列表和当前操作。用户点操作后进入 `confirming`。确认后进入 `running`，模拟 SDK 按步骤回报进度。成功后刷新列表并进入 `succeeded`。失败进入 `failed`，保留错误码和失败步骤。最近任务留在控制台，不必先跳到操作记录页。

支持侧可以注入错误码。选中后，下一次加载或操作失败一次。

## 视觉

浅色运维台风格。主色暂用深红 `#b42318`，危险按钮用红色描边，避免和主按钮填色相同。卡号用等宽字体。当前在用卡用左侧主色条标出。

没有官方品牌手册。主色是暂定值，不是品牌定稿。
