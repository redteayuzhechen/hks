# 设计

## 两种形状

形状 A：React 组件库，外加独立令牌包和 Demo。

形状 B：无框架 Web Components，任何宿主直接插入自定义标签。

选 A。第一版的用户是内部 Demo 和管理端，React 能更快把确认、加载、失败反馈做完整。令牌、错误码、文案放在不依赖 React 的模块里，形状 B 以后可以复用这些数据。

## 模块

```
packages/tokens   颜色、间距、字体、圆角
packages/ui       领域类型、错误码、基础组件、eSIM 组件
apps/demo         模拟 SDK、控制台、组件目录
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
- `running`
- `succeeded`
- `failed`

错误码是封闭集合。每个错误码对应标题、说明、处理建议。

## 组件

基础组件：`Button`、`Dialog`、`Badge`、`Spinner`、`Alert`、`EmptyState`、`Card`、`TextField`。

业务组件：`ProfileStatusBadge`、`ProfileList`、`OperationConfirmDialog`、`OperationFeedback`、`ErrorPanel`。

`ProfileList` 自己处理加载、空态、错误、列表四种展示。调用方只传数据和状态。

## Demo 状态

控制台持有码号列表和当前操作。用户点操作后进入 `confirming`。确认后进入 `running`，调用模拟 SDK。成功后刷新列表并进入 `succeeded`。失败进入 `failed`，保留错误码。

支持侧可以用页面上的“下次操作失败”开关，稳定复现失败路径。

## 视觉

浅色运维台风格。主色用深红，状态色区分启用、停用、失败。卡号用等宽字体。当前在用卡用左侧主色条标出。

没有官方品牌手册，第一版令牌是可替换的起点，不是最终品牌定稿。
