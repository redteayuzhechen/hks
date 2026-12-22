import { Card } from "@hks/ui";
import { DEMO_COPY } from "../i18n";
import { useDemoStore } from "../store";

const SAMPLE = `import { ProfileList, OperationConfirmDialog } from "@hks/ui";
import "@hks/ui/styles.css";

<ProfileList
  status={{ kind: "ready", profiles }}
  selectedId={selectedId}
  onSelect={setSelected}
/>`;

export function IntegrationPage() {
  const { locale } = useDemoStore();
  const copy = DEMO_COPY[locale];

  return (
    <div className="catalog">
      <Card>
        <h2>{copy.integrateTitle}</h2>
        <p>{copy.integrateLead}</p>
        <ol className="plain-list">
          <li>
            {locale === "zh"
              ? "安装并引入 @hks/ui 和 styles.css。"
              : "Install and import @hks/ui and styles.css."}
          </li>
          <li>
            {locale === "zh"
              ? "用宿主代码读取码号列表，再传给 ProfileList。"
              : "Load profiles in the host, then pass them to ProfileList."}
          </li>
          <li>
            {locale === "zh"
              ? "危险操作先进入 confirming，确认后再调用 SDK。"
              : "Move dangerous actions to confirming, then call the SDK after confirm."}
          </li>
          <li>
            {locale === "zh"
              ? "失败时把错误码交给 parseEsimError，再交给 ErrorPanel。"
              : "On failure, pass the error code through parseEsimError and ErrorPanel."}
          </li>
        </ol>
      </Card>
      <Card>
        <h3>{locale === "zh" ? "最小示例" : "Minimal example"}</h3>
        <pre className="code-block">{SAMPLE}</pre>
      </Card>
    </div>
  );
}
