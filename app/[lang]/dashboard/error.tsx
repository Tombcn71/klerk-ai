"use client";

/** When a page cannot be fetched the menu stays and one click tries again. */
export default function DashboardError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="dash" role="alert">
      <header className="dash-head">
        <h1>Deze pagina laadt even niet.</h1>
        <p>Je gegevens zijn gewoon bewaard.</p>
      </header>
      <div>
        <button className="button button-dark" onClick={retry}>
          Opnieuw proberen
        </button>
      </div>
    </div>
  );
}
