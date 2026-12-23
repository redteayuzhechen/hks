# API

## 宿主接入

实现 `EsimSdkAdapter`，再用 `useEsimOperation`。模拟适配器从 `@hks/ui/mock` 引入。

```tsx
const adapter = {
  listProfiles,
  enable,
  disable,
  switchTo,
  download,
};
const esim = useEsimOperation(adapter, "zh");
```

`enable`、`disable`、`switchTo`、`download` 可以接收第二个参数 `progress`。宿主在步骤变化时调用 `progress.report("authenticate")`。不传也不影响原有接入。

`useEsimOperation` 返回 `listStatus`、`phase`、`selected`、`reload`、`request`、`confirm`、`cancel`。`running`、`succeeded`、`failed` 都带 `steps`。

组件不调用 SDK。

## 错误码合同

语言无关合同在 `packages/contract/errors.json`。

`parseEsimError` 接受 UI 错误码，也接受合同里的 `hostCodes`。当前 `hostCodes` 是临时占位，等 SDK 负责人给出正式码后再替换。

## 激活码

`isActivationCode` 接受 LPA 格式，例如 `LPA:1$smdp.example.com$HKS-DEMO-01`。

## 主要组件

- `ProfileList`：`status`、`selectedId`、`onSelect`、`onRetry`、`locale`
- `ProfileActions`：`profile`、`busy`、`onOperate`、`locale`
- `OperationConfirmDialog`：`phase`、`profile`、`onCancel`、`onConfirm`、`locale`
- `OperationFeedback`：`phase`、`locale`、`onRetry`。运行中展示步骤进度，失败时标出失败步骤
- `ErrorPanel`：`error`、`locale`、`onRetry`
