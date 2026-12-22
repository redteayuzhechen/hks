import { Card } from "@hks/ui";
import { DEMO_COPY } from "../i18n";
import { useDemoStore } from "../store";

export function HistoryPage() {
  const { locale, history } = useDemoStore();
  const copy = DEMO_COPY[locale];

  return (
    <Card>
      <h2>{copy.historyTitle}</h2>
      {history.length === 0 ? (
        <p>{copy.emptyHistory}</p>
      ) : (
        <table className="history-table">
          <thead>
            <tr>
              <th>{locale === "zh" ? "时间" : "Time"}</th>
              <th>{locale === "zh" ? "操作" : "Action"}</th>
              <th>{locale === "zh" ? "码号" : "Profile"}</th>
              <th>{locale === "zh" ? "结果" : "Result"}</th>
              <th>{locale === "zh" ? "错误码" : "Error"}</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td>{item.at}</td>
                <td>{item.kind}</td>
                <td>{item.profileName ?? "—"}</td>
                <td>{item.result === "succeeded" ? copy.succeeded : copy.failed}</td>
                <td>{item.errorCode ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}
