import { useState } from "react";
import { AssistantPanel } from "./AssistantPanel";
import { DEMO_COPY } from "./i18n";
import { CatalogPage } from "./pages/CatalogPage";
import { ConsolePage } from "./pages/ConsolePage";
import { HistoryPage } from "./pages/HistoryPage";
import { IntegrationPage } from "./pages/IntegrationPage";
import { OverviewPage } from "./pages/OverviewPage";
import { DemoProvider, useDemoStore } from "./store";

type Page = "overview" | "console" | "catalog" | "history" | "integration";

function Shell() {
  const { locale, setLocale } = useDemoStore();
  const copy = DEMO_COPY[locale];
  const [page, setPage] = useState<Page>("overview");

  const items: { id: Page; label: string }[] = [
    { id: "overview", label: copy.overview },
    { id: "console", label: copy.console },
    { id: "catalog", label: copy.catalog },
    { id: "history", label: copy.history },
    { id: "integration", label: copy.integration },
  ];

  return (
    <div className="app-shell">
      <aside className="app-nav">
        <div>
          <p className="demo-kicker">{copy.product}</p>
          <h1>{copy.subtitle}</h1>
        </div>
        <nav>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={page === item.id ? "is-on" : ""}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="app-main">
        <header className="app-top">
          <span>{copy.role}</span>
          <div className="lang-switch">
            <button
              type="button"
              className={locale === "zh" ? "is-on" : ""}
              onClick={() => setLocale("zh")}
            >
              中文
            </button>
            <button
              type="button"
              className={locale === "en" ? "is-on" : ""}
              onClick={() => setLocale("en")}
            >
              English
            </button>
          </div>
        </header>
        <main>
          {page === "overview" ? <OverviewPage /> : null}
          {page === "console" ? <ConsolePage /> : null}
          {page === "catalog" ? <CatalogPage /> : null}
          {page === "history" ? <HistoryPage /> : null}
          {page === "integration" ? <IntegrationPage /> : null}
        </main>
        <AssistantPanel locale={locale} />
      </div>
    </div>
  );
}

export function App() {
  return (
    <DemoProvider>
      <Shell />
    </DemoProvider>
  );
}
