"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, Suspense } from "react";
import { CheckCircle2, XCircle, MailCheck } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified") === "1";
  const error = searchParams.get("error");
  const [resent, setResent] = useState(false);
  const [resending, setResending] = useState(false);

  const errorMessage = {
    missing: "Missing verification token. Please use the link from your email.",
    invalid: "This verification link is invalid. Please request a new one.",
    used: "This verification link has already been used.",
    expired: "This verification link has expired. Please request a new one.",
    server: "Something went wrong. Please try again later.",
  }[error || ""] || null;

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await fetch("/api/auth/send-verification", { method: "POST" });
      setResent(res.ok);
    } catch {
      setResent(false);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md text-center">
        {verified ? (
          <>
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Email Verified</h1>
            <p className="text-muted-foreground mb-8">
              Your email has been confirmed. You can now use all Sadhan features.
            </p>
            <Link
              href="/dashboard"
              className="inline-block px-6 py-3 bg-accent text-accent-foreground rounded-lg font-medium hover:bg-accent/90 transition-colors"
            >
              Go to Dashboard
            </Link>
          </>
        ) : errorMessage ? (
          <>
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Verification Failed</h1>
            <p className="text-muted-foreground mb-8">{errorMessage}</p>
            <button
              onClick={handleResend}
              disabled={resending}
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-lg font-medium hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              <MailCheck className="w-4 h-4" />
              {resending ? "Sending..." : "Resend Verification Email"}
            </button>
            {resent && (
              <p className="text-sm text-emerald-500 mt-4">Verification email sent. Check your inbox.</p>
            )}
          </>
        ) : (
          <>
            <MailCheck className="w-12 h-12 text-accent mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Check Your Email</h1>
            <p className="text-muted-foreground mb-8">
              We&apos;ve sent you a verification link. Click it to confirm your email address.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-muted-foreground">Loading...</div>
    </div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
