import { useState } from "react";
import { CatalogPage } from "./pages/CatalogPage";
import { ConsolePage } from "./pages/ConsolePage";

type Page = "console" | "catalog";

export function App() {
  const [page, setPage] = useState<Page>("console");

  return (
    <div className="demo-shell">
      <header className="demo-header">
        <div>
          <p className="demo-kicker">HKS UI</p>
          <h1>eSIM Monitor 标准 Demo</h1>
        </div>
        <nav>
          <button
            type="button"
            className={page === "console" ? "is-on" : ""}
            onClick={() => setPage("console")}
          >
            控制台
          </button>
          <button
            type="button"
            className={page === "catalog" ? "is-on" : ""}
            onClick={() => setPage("catalog")}
          >
            组件目录
          </button>
        </nav>
      </header>
      <main>{page === "console" ? <ConsolePage /> : <CatalogPage />}</main>
    </div>
  );
}
