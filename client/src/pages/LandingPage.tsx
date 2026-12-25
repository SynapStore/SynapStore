import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  ClipboardList,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

const features = [
  {
    icon: Boxes,
    title: "Batch-level stock",
    body: "Record each medicine as batches with quantity and expiry. Checkout uses first-expiry, first-out among batches that are still in date.",
  },
  {
    icon: AlertTriangle,
    title: "Expiry and low-stock alerts",
    body: "See batches approaching expiry and items below the reorder quantity before they become a counter problem.",
  },
  {
    icon: ClipboardList,
    title: "Checkout and receipts",
    body: "Store owners, managers, and staff can complete a sale. Read-only accounts cannot check out. Expired batches are not sold.",
  },
  {
    icon: Truck,
    title: "Supplier requests",
    body: "Connect a store with suppliers, send reorder or return requests, and track whether a request is pending, accepted, or fulfilled.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3 text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Store className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">MedLedger</span>
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:py-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-700">
              Pharmacy inventory
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Stock, expiry, and supplier reorders in one ledger.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              MedLedger is a pharmacy inventory and supplier platform. Store
              teams keep batch records, sell only in-date stock, and send
              reorder requests to connected suppliers.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-800"
              >
                Open the workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                How a store uses it
              </a>
            </div>
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
              What the product records
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="text-slate-500">Stock unit</dt>
                <dd className="font-medium text-slate-900">Batch and expiry</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="text-slate-500">Sale rule</dt>
                <dd className="font-medium text-slate-900">No expired batches</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="text-slate-500">Checkout roles</dt>
                <dd className="text-right font-medium text-slate-900">
                  Owner, manager, staff
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Supplier flow</dt>
                <dd className="font-medium text-slate-900">Request and fulfil</dd>
              </div>
            </dl>
          </aside>
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-2 sm:px-6">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <feature.icon className="h-5 w-5 text-teal-700" />
                <h2 className="mt-4 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {feature.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            How a store uses MedLedger
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            <li className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                Step 1
              </p>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Create the store
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                A store owner signs in, creates the pharmacy record, and invites
                the roles that will work the counter.
              </p>
            </li>
            <li className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                Step 2
              </p>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Enter batch stock
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Add medicines with batch numbers, quantities, and expiry dates.
                Low-stock and near-expiry items stay visible on the dashboard.
              </p>
            </li>
            <li className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                Step 3
              </p>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Sell and reorder
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Checkout deducts in-date batches. When stock runs low, send a
                reorder request to a connected supplier.
              </p>
            </li>
          </ol>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} MedLedger. College project.</p>
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            <span>Role checks apply on checkout and store access.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
