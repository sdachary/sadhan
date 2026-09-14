import { useState, useEffect } from "react";
import { Shield, X } from "lucide-react";
import { CONSENT_FEATURES, fetchConsents, setConsent, getConsentStatus, ConsentFeature } from "@/lib/dpdp/consent";

interface ConsentGateProps {
  feature?: string;
  children: React.ReactNode;
  onConsentGiven?: () => void;
}

export function ConsentGate({ feature = "ai_processing", children, onConsentGiven }: ConsentGateProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [consented, setConsented] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConsents()
      .then((consents) => {
        const status = getConsentStatus(consents, feature as ConsentFeature);
        setConsented(status === true);
        setLoading(false);
      })
      .catch(() => {
        setConsented(false);
        setLoading(false);
      });
  }, [feature]);

  const handleGrant = async () => {
    await setConsent(feature as ConsentFeature, true);
    setConsented(true);
    setShowDialog(false);
    onConsentGiven?.();
  };

  if (loading) {
    return <div className="opacity-50 pointer-events-none">{children}</div>;
  }

  if (consented) {
    return <>{children}</>;
  }

  return (
    <>
      <div
        onClick={() => setShowDialog(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setShowDialog(true);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Open AI consent dialog"
        className="relative cursor-pointer"
      >
        {children}
        <div className="absolute inset-0 bg-white/60 rounded-lg flex items-center justify-center">
          <Shield className="w-5 h-5 text-indigo-600" />
        </div>
      </div>

      {showDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-600" />
                <h3 className="font-semibold text-slate-900">AI Processing Consent</h3>
              </div>
              <button onClick={() => setShowDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-4">
              This feature uses AI to analyze your data. We need your consent to proceed under India's DPDP Act.
            </p>

            <div className="bg-slate-50 rounded-lg p-3 mb-4">
              <p className="text-sm font-medium text-slate-700">
                {CONSENT_FEATURES.find(f => f.id === feature)?.label || feature}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {CONSENT_FEATURES.find(f => f.id === feature)?.description || "AI-powered feature"}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDialog(false)}
                className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Not now
              </button>
              <button
                onClick={handleGrant}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                I consent
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
