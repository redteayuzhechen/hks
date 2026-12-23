# HKS UI

eSIM Monitor 的 Web 组件库 v0.4。它给 Demo、联调工具和内部页面提供同一套基础组件、码号操作组件和 headless 状态机。

需求分析见 [docs/requirements-analysis.md](docs/requirements-analysis.md)。设计见 [docs/design.md](docs/design.md)。API 见 [docs/api.md](docs/api.md)。验收见 [docs/acceptance.md](docs/acceptance.md)。变更见 [CHANGELOG.md](CHANGELOG.md)。

## 仓库内容

- `packages/tokens`：颜色、间距、字体、圆角
- `packages/contract`：跨端错误码和文案合同
- `packages/ui`：组件、错误解析、SDK adapter、headless hook
- `apps/demo`：标准 Demo
- `apps/integration-demo`：第二个消费方，从构建产物接入

## 启动

需要 Node.js 20 或更高版本。

```
npm install
npm run dev
```

公网 Demo：https://redteayuzhechen.github.io/hks/

本地启动后，标准 Demo 默认是 `http://localhost:5173/`。

第二个消费方：

```
npm run dev:integration
```

公网地址：https://redteayuzhechen.github.io/hks/integration/

本地默认是 `http://localhost:5174/`。

代码仓库：https://github.com/redteayuzhechen/hks

## 校验

```
npm run verify
```

该命令会跑测试、类型检查、构建，以及 `npm pack` 后的安装冒烟。

## 接入

```tsx
import { ProfileList, useEsimOperation } from "@hks/ui";
import "@hks/ui/styles.css";
```

宿主实现 `EsimSdkAdapter`。组件不调用 SDK。

## 当前范围

这一版交付 Web 组件库、跨端合同、标准 Demo 和第二消费方。Android 原生库和 Linux 原生控件库仍不在这一版。`errors.json` 里的 `hostCodes` 是临时占位，不是官方 SDK 错误码。
