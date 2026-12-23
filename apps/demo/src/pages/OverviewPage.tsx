import { Badge, Card, ProfileStatusBadge, esimError } from "@hks/ui";
import { DEMO_COPY, kindLabel } from "../i18n";
import { useDemoStore } from "../store";

export function OverviewPage() {
  const { locale, listStatus, history, phase, selected } = useDemoStore();
  const copy = DEMO_COPY[locale];
  const profiles = listStatus.kind === "ready" ? listStatus.profiles : [];
  const active = profiles.find((profile) => profile.active);
  const latest = history[0];
  const risks = [
    listStatus.kind === "ready" && !active ? copy.noActive : null,
    listStatus.kind === "error" ? esimError(listStatus.error.code, locale).title : null,
    latest?.result === "failed"
      ? `${copy.lastFailed}${latest.errorCode ? ` · ${latest.errorCode}` : ""}`
      : null,
  ].filter((item): item is string => Boolean(item));

  return (
    <div className="overview">
      <h2>{copy.overviewTitle}</h2>
      <div className="kpi-grid">
        <Card>
          <p>{copy.total}</p>
          <strong>{profiles.length}</strong>
        </Card>
        <Card>
          <p>{copy.active}</p>
          <strong>{active ? active.nickname : "—"}</strong>
        </Card>
        <Card>
          <p>{copy.enabled}</p>
          <strong>{profiles.filter((profile) => profile.state === "enabled").length}</strong>
        </Card>
        <Card>
          <p>{copy.disabled}</p>
          <strong>{profiles.filter((profile) => profile.state === "disabled").length}</strong>
        </Card>
      </div>

      <div className="overview-grid">
        <Card>
          <h3>{copy.risks}</h3>
          {risks.length === 0 ? (
            <p>{copy.noRisk}</p>
          ) : (
            <ul className="plain-list">
              {risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h3>{copy.recent}</h3>
          {phase.status === "running" ? (
            <div className="activity-row is-live">
              <div>
                <strong>
                  {kindLabel(phase.kind, locale)}
                  {selected ? ` · ${selected.nickname}` : ""}
                </strong>
              </div>
              <Badge tone="warn">{copy.running}</Badge>
            </div>
          ) : null}
          {history.length === 0 && phase.status !== "running" ? (
            <p>{copy.emptyHistory}</p>
          ) : (
            <ul className="activity-list">
              {history.slice(0, 5).map((item) => (
                <li key={item.id} className="activity-row">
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
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {active ? (
        <Card>
          <div className="profile-summary">
            <div>
              <strong>{active.nickname}</strong>
              <p>
                {active.provider} · {active.iccid}
              </p>
            </div>
            <ProfileStatusBadge profile={active} locale={locale} />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
