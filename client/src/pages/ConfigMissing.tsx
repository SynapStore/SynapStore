import { Link } from "react-router-dom";

export default function ConfigMissing() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
          MedLedger
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          API URL is not configured
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          This web app needs the Express API origin before sign-in, dashboards,
          checkout, or supplier requests can run. Set{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">
            VITE_API_URL
          </code>{" "}
          to that origin, for example{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">
            https://api.example.com
          </code>
          , then rebuild the client.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-slate-600 list-disc pl-5">
          <li>
            Do not append{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">
              /api/v1
            </code>
            . The client adds that path.
          </li>
          <li>
            Host the API on a persistent Node.js server with PostgreSQL and
            Redis.
          </li>
          <li>
            Allow this site origin in the API{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">
              FRONTEND_URL
            </code>{" "}
            or{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-800">
              FRONTEND_ORIGINS
            </code>
            .
          </li>
        </ul>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
        >
          Back to overview
        </Link>
      </div>
    </div>
  );
}
