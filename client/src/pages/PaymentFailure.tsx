import { useSearchParams, Link } from "react-router-dom";
import { XCircle } from "lucide-react";

const PaymentFailure = () => {
  const [searchParams] = useSearchParams();
  const error =
    searchParams.get("error") || "The payment could not be completed.";
  const txnid = searchParams.get("txnid");

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
          <XCircle className="h-8 w-8 text-red-600" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-semibold text-slate-900">
          Payment failed
        </h1>
        <p className="mt-2 text-center text-sm leading-6 text-slate-600">
          No charge was confirmed for this attempt.
        </p>
        <div className="mt-6 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {decodeURIComponent(error)}
          {txnid ? (
            <p className="mt-2 font-mono text-xs text-slate-600">
              Reference {txnid}
            </p>
          ) : null}
        </div>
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

export default PaymentFailure;
