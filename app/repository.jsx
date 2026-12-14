"use client";
import { translate } from "../lib/language.mjs";
import { redactData } from "../lib/redact.mjs";
import { useState } from "react";
export default function Repository({
  project,
  projects,
  selected,
  select,
  update,
  newProject,
  session,
  language,
}) {
  const tr = (key) => translate(language, key);
  const [repo, setRepo] = useState(project?.repository?.repo || ""),
    [branch, setBranch] = useState(project?.repository?.branch || ""),
    [fileSearch, setFileSearch] = useState(""),
    [token, setToken] = useState(""),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState("");
  if (!project)
    return (
      <section className="panel repo-empty">
        <span className="repo-icon" aria-hidden="true">
          ⌘
        </span>
        <h1>{tr("Repository intelligence")}</h1>
        <p>{tr("Create a project to attach a GitHub inventory.")}</p>
        <button onClick={newProject}>{tr("Create project")}</button>
      </section>
    );
  const result = project.repository;
  const visiblePaths = (result?.paths || []).filter((path) =>
    path.toLowerCase().includes(fileSearch.trim().toLowerCase()),
  );
  const scan = async () => {
    if (!session && process.env.NODE_ENV !== "development") {
      setMsg("Sign in via Cloud account before scanning a repository.");
      return;
    }
    setBusy(true);
    setMsg("Reading repository metadata and tree…");
    try {
      const r = await fetch("/api/repository", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.token ? { "x-vibeforge-session": session.token } : {}),
          ...(token.trim() ? { "x-github-token": token.trim() } : {}),
        },
        body: JSON.stringify({ repo, branch: branch.trim() }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      if (!update({ repository: d.inventory })) {
        setMsg("Replacement cancelled. Existing inventory retained.");
        return;
      }
      setFileSearch("");
      setMsg(
        "Inventory saved locally. Review evidence before generating a blueprint.",
      );
    } catch (e) {
      setMsg(e.message);
    } finally {
      setToken("");
      setBusy(false);
    }
  };
  const download = () => {
    const u = URL.createObjectURL(
      new Blob([JSON.stringify(redactData(result), null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = u;
    a.download = "repository-inventory.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };
  return (
    <>
      <header className="repo-hero">
        <div>
          <div className="eyebrow">{tr("DEVELOPMENT WORKSPACE / GITHUB")}</div>
          <h1>{tr("GitHub Repository Intelligence")}</h1>
          <p>
            {tr(
              "Understand your codebase before planning the next change. Scan metadata and captured file paths without modifying the repository.",
            )}
          </p>
        </div>
        <span className="repo-badge">{tr("Read-only access")}</span>
      </header>
      <div className="repo-layout">
        <section
          className="panel repo-connect"
          aria-label={tr("Repository scan")}
        >
          <div className="eyebrow">{tr("01 / CONNECT")}</div>
          <h2>{tr("Scan a repository")}</h2>
          <p>{tr("Choose a project and paste the GitHub repository link.")}</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy && repo.trim()) scan();
            }}
          >
            <label>
              {tr("Active project")}
              <select
                value={selected}
                onChange={(e) => select(e.target.value)}
                disabled={busy}
              >
                {projects.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {tr("GitHub repository")}
              <input
                required
                placeholder="owner/repository"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                disabled={busy}
              />
            </label>
            <details>
              <summary>{tr("Branch and private repository settings")}</summary>
              <label>
                {tr("Branch name (optional)")}
                <input
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder={tr("Default branch")}
                  maxLength={255}
                  disabled={busy}
                />
              </label>
              <small>
                {tr(
                  "Leave blank for the default branch. Each scan resolves an exact commit before reading the tree.",
                )}
              </small>
              <label>
                {tr("Optional GitHub read-only token for private repos")}
                <input
                  type="password"
                  autoComplete="off"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  disabled={busy}
                />
              </label>
              <p>
                {tr(
                  "Use a fine-grained token with read-only Contents access. Tokens are not persisted.",
                )}
              </p>
            </details>
            <div className="repo-action">
              <button disabled={busy || !repo.trim()}>
                {tr(busy ? "Scanning…" : "Scan repository ↗")}
              </button>
              <small>{tr("Public or authorized private repositories")}</small>
            </div>
            {busy && <div className="loading-track" aria-hidden="true" />}
            <p role="status">{tr(msg)}</p>
          </form>
        </section>
        <aside className="panel repo-guide" aria-label={tr("Scan guide")}>
          <div className="eyebrow">{tr("02 / REVIEW")}</div>
          <h2>{tr("What you will get")}</h2>
          <ol>
            <li>
              <strong>{tr("Technology overview")}</strong>
              <small>{tr("Stack signals and detected dependencies")}</small>
            </li>
            <li>
              <strong>{tr("Readiness signals")}</strong>
              <small>{tr("Review indicators and suggested next steps")}</small>
            </li>
            <li>
              <strong>{tr("Searchable file inventory")}</strong>
              <small>
                {tr("Captured paths and a downloadable JSON report")}
              </small>
            </li>
          </ol>
          <div className="repo-note">
            <strong>{tr("No code execution or commits")}</strong>
            <p>
              {tr(
                "Inventory may include private file names. It is saved locally and included in cloud snapshots if you save one.",
              )}
            </p>
          </div>
        </aside>
      </div>
      {!result && (
        <section
          className="panel repo-empty"
          aria-label={tr("Inventory status")}
        >
          <span className="repo-icon" aria-hidden="true">
            ▤
          </span>
          <h2>{tr("Your inventory will appear here")}</h2>
          <p>{tr("Scan a repository to explore its captured structure.")}</p>
        </section>
      )}
      {result && (
        <>
          <div className="stats studioStats">
            {[
              ["Files", result.fileCount],
              ["Stack signals", result.stack.length],
              ["Dependencies", result.dependencies.length],
              ["Tree", result.truncated ? "Partial" : "Complete"],
            ].map(([k, v]) => (
              <article key={k}>
                <small>{tr(k)}</small>
                <strong>{typeof v === "string" ? tr(v) : v}</strong>
              </article>
            ))}
          </div>
          <section className="panel repo-results">
            <div className="eyebrow">{tr("03 / RESULTS")}</div>
            <div className="sectionhead">
              <h2>{result.repo}</h2>
              <button className="ghost" onClick={download}>
                {tr("Export inventory JSON")}
              </button>
            </div>
            <p>{result.description}</p>
            <small className="repo-commit">
              {result.branch} · {result.sha} · {result.scannedAt}
            </small>
            <h3>{tr("Detected stack")}</h3>
            <div className="repo-tags">
              {result.stack.length ? (
                result.stack.map((item, index) => (
                  <span key={index}>{item}</span>
                ))
              ) : (
                <span>{tr("Unknown")}</span>
              )}
            </div>
            <h3>{tr("Readiness signals")}</h3>
            <div className="repo-signals">
              {Object.entries(result.signals).map(([k, v]) => (
                <div key={k}>
                  <span>{k}</span>
                  <small className={v ? "gate-ok" : "gate-pending"}>
                    {tr(v ? "Detected" : "Not detected")}
                  </small>
                </div>
              ))}
            </div>
            <h3>{tr("Review recommendations")}</h3>
            {result.suggestions.map((x) => (
              <p key={x}>{x}</p>
            ))}
            <h3>{tr("Scope and limitations")}</h3>
            {result.limitations.map((x) => (
              <p key={x}>{x}</p>
            ))}
          </section>
          <section className="panel studioPanel">
            <h2>{tr("File inventory")}</h2>
            <small>
              {tr("Up to 300 paths, sensitive filename patterns excluded.")}
            </small>
            <label>
              {tr("Search captured files")}
              <input
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
                placeholder={tr("Search by filename or folder")}
              />
            </label>
            <p role="status">
              {visiblePaths.length} {tr("of")} {result.paths.length}{" "}
              {tr("captured paths")}
            </p>
            <pre>{visiblePaths.join("\n") || tr("No matching files.")}</pre>
          </section>
        </>
      )}
    </>
  );
}
