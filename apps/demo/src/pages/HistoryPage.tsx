import { Badge, Card, stepLabel, stepStatusLabel } from "@hks/ui";
import { DEMO_COPY, kindLabel } from "../i18n";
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
        <ul className="activity-list">
          {history.map((item) => (
            <li key={item.id}>
              <details>
                <summary className="activity-row">
                  <div>
                    <strong>
                      {kindLabel(item.kind, locale)}
                      {item.profileName ? ` · ${item.profileName}` : ""}
                    </strong>
                    <p>
                      {item.at}
                      {item.errorCode ? ` · ${item.errorCode}` : ""}
                    </p>
                  </div>
                  <Badge tone={item.result === "succeeded" ? "ok" : "danger"}>
                    {item.result === "succeeded" ? copy.succeeded : copy.failed}
                  </Badge>
                </summary>
                {item.steps && item.steps.length > 0 ? (
                  <ol className="activity-steps">
                    {item.steps.map((step) => (
                      <li key={step.id}>
                        {stepLabel(step.id, locale)} ·{" "}
                        {stepStatusLabel(step.status, locale)}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="muted">{copy.noSteps}</p>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
