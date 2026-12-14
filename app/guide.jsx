"use client";
import { translate } from "../lib/language.mjs";
export default function Guide({ go, projects, exportAll, clearAll, language }) {
  const tr = (key) => translate(language, key);
  const steps = [
    [
      "new",
      "01",
      "Create a project",
      "Define purpose, users and target agent.",
    ],
    [
      "studio",
      "02",
      "Build the blueprint",
      "Use your own API key or start a manual draft. Review and approve.",
    ],
    [
      "repository",
      "03",
      "Inspect existing repository",
      "Import read-only metadata and commit-bound inventory where relevant.",
    ],
    [
      "context",
      "04",
      "Manage context",
      "Capture decisions, checkpoints and export handoff instructions.",
    ],
    [
      "mission",
      "05",
      "Coordinate agents",
      "Assign scoped tasks, send handoffs manually and review evidence.",
    ],
    [
      "quality",
      "06",
      "Verify and release",
      "Track bugs, import CI, record release evidence and plan rollback.",
    ],
  ];
  return (
    <>
      <div className="eyebrow">
        {tr("VIBEFORGE · PRIVATE RELEASE CANDIDATE")}
      </div>
      <h1>{tr("Start here")}</h1>
      <p>
        {tr("From idea to production, with human oversight at every stage.")}
      </p>
      <section className="panel studioPanel">
        <h2>{tr("Choose your starting point")}</h2>
        <p>
          {tr(
            "Start locally without an account or API key. Sign in only when you need cloud snapshots or hosted AI and GitHub services. AI generation may incur charges on your own provider account.",
          )}
        </p>
        <div className="actions">
          <button onClick={() => go("new")}>
            {tr("Start a local project")}
          </button>
          <button className="ghost" onClick={() => go("cloud")}>
            {tr("Set up cloud access")}
          </button>
        </div>
        <small>
          {tr(
            "This private release candidate is not a public production service. Export important work and review all generated plans.",
          )}
        </small>
      </section>
      <div className="tiles guidegrid">
        {steps.map(([id, n, t, d]) => (
          <article key={id}>
            <span className="eyebrow">{n}</span>
            <h3>{tr(t)}</h3>
            <p>{tr(d)}</p>
            <button className="ghost" onClick={() => go(id)}>
              {tr("Open →")}
            </button>
          </article>
        ))}
      </div>
      <section className="panel studioPanel">
        <h2>{tr("Your data and privacy")}</h2>
        <p>
          {tr(
            "Local projects, documents, reports and memory are stored in this browser. Saved architecture drafts and language preferences also stay in this browser. Cloud backups are optional and saved to the VibeForge Supabase project when you request them. Signing out does not erase local data. Use a private browser profile on shared devices.",
          )}
        </p>
        <p>
          {tr(
            "API keys and GitHub tokens are held in the relevant form while in use and are not saved by VibeForge to project storage. AI requests send your selected project data and key to the chosen provider; GitHub requests send the selected repository reference and optional token to GitHub. Provider privacy, retention and charges depend on your provider agreement. Do not submit secrets in project notes or logs.",
          )}
        </p>
        <p>
          {tr(
            "Direct shares and team publications store a limited project brief in Supabase. Members can read existing team publications according to their current role. Revoking a share or membership cannot erase a copy already imported or downloaded by another person. Only share content you have permission to disclose.",
          )}
        </p>
        <p>
          {tr(
            "These are product data-handling notes, not a finalized legal privacy policy or terms. The operator must approve formal terms, retention and support/contact details before public release.",
          )}
        </p>
        <div className="actions">
          <button disabled={!projects.length} onClick={exportAll}>
            {tr("Export local projects JSON")}
          </button>
          <button
            className="ghost"
            disabled={!projects.length}
            onClick={clearAll}
          >
            {tr("Clear local projects")}
          </button>
        </div>
        <small>
          {tr(
            "Clearing local projects does not delete saved architecture drafts, language preferences, cloud snapshots, team publications or the account. Clear architecture drafts in the architecture editor first if needed. Use Cloud account and Team collaboration to manage cloud records.",
          )}
        </small>
        <button className="ghost" onClick={() => go("cloud")}>
          {tr("Cloud account →")}
        </button>
      </section>
      <section className="panel studioPanel">
        <h2>{tr("Workspace operations")}</h2>
        <p>
          {tr(
            "Review blocked tasks, open high-priority bugs and missing recorded release evidence across local projects. The report is not platform-wide monitoring and does not expose other users’ private records.",
          )}
        </p>
        <button className="ghost" onClick={() => go("operations")}>
          {tr("Open workspace operations →")}
        </button>
      </section>
      <section className="panel studioPanel">
        <h2>{tr("Safety & limitations")}</h2>
        <p>
          {tr(
            "VibeForge does not remotely execute coding agents, run arbitrary repository code, certify test results or deploy user projects automatically. The optional local OpenCode runner requires an explicitly confirmed launch on a trusted checkout. Custom gateways require sign-in, public HTTPS and approved hosts in hosted deployments. Always verify actual test evidence and obtain release approval.",
          )}
        </p>
      </section>
    </>
  );
}
