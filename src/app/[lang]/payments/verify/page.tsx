"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import type { PaymentTransaction } from "@/types/api";

function VerifyCallbackContent() {
  const params = useParams<{ lang: string }>();
  const lang = params?.lang === "ne" ? "ne" : "en";
  const searchParams = useSearchParams();

  const dataParam = searchParams.get("data");
  const pidxParam = searchParams.get("pidx");

  const [tx, setTx] = useState<PaymentTransaction | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!dataParam && !pidxParam) return;
    endpoints
      .verifyPaymentCallback(
        dataParam
          ? { provider: "ESEWA", data: dataParam }
          : { provider: "KHALTI", pidx: pidxParam! },
      )
      .then(setTx)
      .catch((err) => setError(apiErrorMessage(err, "Payment verification failed.")));
  }, [dataParam, pidxParam]);

  if (!dataParam && !pidxParam) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <XCircle className="h-10 w-10 text-red-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Missing Payment Reference</h1>
        <p className="text-sm text-slate-600">
          No eSewa or Khalti callback token was found in the URL.
        </p>
        <Link
          href={`/${lang}/audit`}
          className="inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Document Audit
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <XCircle className="h-10 w-10 text-red-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Verification Failed</h1>
        <p className="text-sm text-red-700">{error}</p>
        <Link
          href={`/${lang}/audit`}
          className="inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Document Audit
        </Link>
      </div>
    );
  }

  if (!tx) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-red-700 mx-auto" />
        <h1 className="text-lg font-bold text-slate-900">
          Verifying Payment Server-to-Server...
        </h1>
        <p className="text-xs text-slate-500">
          Confirming directly with the payment gateway. Please do not close this tab.
        </p>
      </div>
    );
  }

  const verified = tx.status === "VERIFIED";

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
      {verified ? (
        <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
      ) : (
        <XCircle className="h-12 w-12 text-red-600 mx-auto" />
      )}
      <h1 className="text-xl font-bold text-slate-900">
        {verified ? "Payment Verified" : `Payment Status: ${tx.status}`}
      </h1>
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-left text-xs space-y-1.5">
        <div>
          <strong>Provider:</strong> {tx.provider}
        </div>
        <div>
          <strong>Reference:</strong> {tx.gateway_reference}
        </div>
        <div>
          <strong>Amount:</strong> NPR {tx.amount_npr}
        </div>
      </div>
      <div className="flex justify-center gap-3">
        <Link
          href={`/${lang}/audit`}
          className="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white"
        >
          View Document Audit
        </Link>
        <Link
          href={`/${lang}/agents`}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
        >
          Agents Marketplace
        </Link>
      </div>
    </div>
  );
}

export default function PaymentVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-slate-500">
          Loading payment verification...
        </div>
      }
    >
      <VerifyCallbackContent />
    </Suspense>
  );
}
