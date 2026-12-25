import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const txnid = searchParams.get("txnid");

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal-50">
          <CheckCircle2 className="h-8 w-8 text-teal-700" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-semibold text-slate-900">
          Payment recorded
        </h1>
        <p className="mt-2 text-center text-sm leading-6 text-slate-600">
          The payment gateway reported a successful transaction.
        </p>
        <dl className="mt-6 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Transaction ID</dt>
            <dd className="font-mono text-slate-800">{txnid || "Not provided"}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Status</dt>
            <dd className="font-medium text-teal-700">Confirmed</dd>
          </div>
        </dl>
        <Link
          to="/store/dashboard"
          className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white"
        >
          Return to dashboard
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
