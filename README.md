# HKS UI

公司级 Web UI 组件库的第一版。它给 eSIM Monitor SDK Demo、联调工具和内部页面提供同一套基础组件和码号操作组件。

需求分析见 [docs/requirements-analysis.md](docs/requirements-analysis.md)。设计见 [docs/design.md](docs/design.md)。验收用例见 [docs/acceptance.md](docs/acceptance.md)。

## 仓库内容

- `packages/tokens`：颜色、间距、字体、圆角
- `packages/ui`：基础组件和 eSIM 业务组件
- `apps/demo`：标准 Demo 和组件目录

## 启动

需要 Node.js 20 或更高版本。

```
npm install
npm run dev
```

浏览器打开终端里给出的本地地址。默认进入总览。左侧可以切换控制台、组件目录、操作记录和接入说明。右上角可以切换中文和 English。

## 校验

```
npm run verify
```

## 在页面里引用

```tsx
import { Button, ProfileList } from "@hks/ui";
import "@hks/ui/styles.css";
```

`@hks/ui` 不调用 SDK。宿主负责取码号、执行启用、停用、切卡、下载，再把结果传回组件。

## 第一版范围

这一版交付 Web 组件库、设计令牌和标准 Demo。Android 原生库和 Linux 原生控件库不在这一版。原因和后续计划写在需求分析里。
