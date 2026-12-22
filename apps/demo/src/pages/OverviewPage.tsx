import { Card, ProfileStatusBadge } from "@hks/ui";
import { DEMO_COPY } from "../i18n";
import { useDemoStore } from "../store";

export function OverviewPage() {
  const { locale, listStatus, history } = useDemoStore();
  const copy = DEMO_COPY[locale];
  const profiles = listStatus.kind === "ready" ? listStatus.profiles : [];
  const active = profiles.find((profile) => profile.active);
  const lastFailed = history.find((item) => item.result === "failed");
  const risks = [
    listStatus.kind === "ready" && !active ? copy.noActive : null,
    lastFailed ? `${copy.lastFailed} · ${lastFailed.errorCode ?? ""}` : null,
    listStatus.kind === "error" ? listStatus.error.title : null,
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
          {history.length === 0 ? (
            <p>{copy.emptyHistory}</p>
          ) : (
            <ul className="plain-list">
              {history.slice(0, 5).map((item) => (
                <li key={item.id}>
                  {item.at} · {item.kind} ·{" "}
                  {item.result === "succeeded" ? copy.succeeded : copy.failed}
                  {item.profileName ? ` · ${item.profileName}` : ""}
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
