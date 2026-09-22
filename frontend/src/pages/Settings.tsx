
import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Eye, EyeOff, CheckCircle2, XCircle, Loader2, Save, FlaskConical, Shield, Trash2, AlertTriangle, Download } from "lucide-react";
import { ComputeSettings } from "@/components/settings/ComputeSettings";
import { CONSENT_FEATURES, fetchConsents, setConsent, getConsentStatus, type ConsentFeature, type ConsentRecord } from '@/lib/dpdp/consent';

const PROVIDERS = [
  { id: 'groq', name: 'Groq', models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768', 'gemma2-9b-it'] },
  { id: 'openrouter', name: 'OpenRouter', models: ['google/gemini-2.0-flash-lite:free', 'meta-llama/llama-3.3-70b-instruct', 'openai/gpt-4o-mini', 'anthropic/claude-3-haiku'] },
  { id: 'gemini', name: 'Gemini', models: ['gemini-2.0-flash-lite', 'gemini-2.0-flash', 'gemini-1.5-pro'] },
  { id: 'openai', name: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo'] },
  { id: 'claude', name: 'Claude', models: ['claude-3-haiku-20240307', 'claude-3-5-sonnet-20241022'] },
];

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [provider, setProvider] = useState('groq');
  const [apiKey, setApiKey] = useState('');
  const [hasStoredKey, setHasStoredKey] = useState(false);
  const [maskedKey, setMaskedKey] = useState<string | null>(null);
  const [model, setModel] = useState('llama-3.3-70b-versatile');
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saveResult, setSaveResult] = useState<{ success: boolean; message: string } | null>(null);
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [consentLoading, setConsentLoading] = useState(false);
  const [consentSaving, setConsentSaving] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteResult, setDeleteResult] = useState<{ success: boolean; message: string } | null>(null);
  const [deletionPending, setDeletionPending] = useState<{ scheduled_for: string; requested_at: string } | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      setTimeout(() => setLoading(false));
      return;
    }
    if (!user) return;

    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings/ai');
        const json = await res.json();
        if (json.success && json.settings) {
          setProvider(json.settings.provider);
          setModel(json.settings.model);
          setHasStoredKey(!!json.settings.hasKey);
          setMaskedKey(json.settings.maskedKey || null);
        }
      } catch (err) {
        console.error('Failed to fetch settings:', err);
      }
    };

    const loadConsents = async () => {
      setConsentLoading(true);
      const data = await fetchConsents();
      setConsents(data);
      setConsentLoading(false);
    };

    fetchSettings();
    loadConsents();
    (async () => {
      try {
        const res = await fetch('/api/account/delete');
        const json = await res.json();
        if (json.success) setDeletionPending(json.request);
      } catch {
        // No pending request (or backend unreachable) — deletion section stays default.
      }
    })();
  }, [user, authLoading]);

  const handleTest = async () => {
    if (!apiKey.trim() && !hasStoredKey) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/settings/ai/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiKey.trim() ? { provider, apiKey } : { provider }),
      });
      const json = await res.json();
      setTestResult({ success: json.success, message: json.message });
    } catch {
      setTestResult({ success: false, message: 'Network error' });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (!apiKey.trim() && !hasStoredKey) return;
    setSaving(true);
    setSaveResult(null);
    try {
      const res = await fetch('/api/settings/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiKey.trim() ? { provider, apiKey: apiKey.trim(), model } : { provider, model }),
      });
      const json = await res.json();
      setSaveResult({ success: json.success, message: json.message });
      if (json.success) {
        setApiKey('');
        setHasStoredKey(true);
        setTimeout(() => setSaveResult(null), 3000);
      }
    } catch {
      setSaveResult({ success: false, message: 'Network error' });
    } finally {
      setSaving(false);
    }
  };

  const handleConsentToggle = async (feature: string, granted: boolean) => {
    setConsentSaving(feature);
    const ok = await setConsent(feature as ConsentFeature, granted);
    if (ok) {
      const data = await fetchConsents();
      setConsents(data);
    }
    setConsentSaving(null);
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/account/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        setExportError('Export failed — please try again.');
        return;
      }
      const json = await res.json();
      const blob = new Blob([JSON.stringify(json.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sadhan-data-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setExportError('Network error — please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;
    setDeleting(true);
    setDeleteResult(null);
    try {
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmed: true }),
      });
      const json = await res.json();
      setDeleteResult({ success: json.success, message: json.message || 'Account scheduled for deletion' });
      if (json.success) {
        setDeletionPending(json.request || null);
        setShowDeleteConfirm(false);
        setDeleteConfirmText('');
      }
    } catch {
      setDeleteResult({ success: false, message: 'Network error' });
    } finally {
      setDeleting(false);
    }
  };

  const handleCancelDeletion = async () => {
    setCancelling(true);
    try {
      const res = await fetch('/api/account/delete', { method: 'DELETE' });
      const json = await res.json();
      setDeleteResult({ success: json.success, message: json.message || 'Deletion request cancelled' });
      if (json.success) setDeletionPending(null);
    } catch {
      setDeleteResult({ success: false, message: 'Network error' });
    } finally {
      setCancelling(false);
    }
  };

  const currentProvider = PROVIDERS.find(p => p.id === provider);

  const handleProviderChange = (newProvider: string) => {
    setProvider(newProvider);
    const p = PROVIDERS.find(x => x.id === newProvider);
    if (p) setModel(p.models[0]);
    setTestResult(null);
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (!user) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Please sign in to access settings.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Settings</h1>
          <p className="text-muted-foreground mt-1">
            Configure your own AI provider. Your API key is encrypted at rest and used directly from your browser.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <p className="block text-sm font-medium text-foreground mb-2">Provider</p>
            <div className="grid grid-cols-5 gap-2">
              {PROVIDERS.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleProviderChange(p.id)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    provider === p.id
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-muted text-muted-foreground hover:bg-muted-foreground/10 border border-border'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-foreground mb-2">API Key</label>
            <div className="relative">
              <input
                id="apiKey"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={e => { setApiKey(e.target.value); setTestResult(null); }}
                placeholder={maskedKey ? maskedKey : "sk-..."}
                className="w-full px-4 py-2.5 pr-10 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {hasStoredKey && (
              <p className="text-xs text-muted-foreground mt-1.5">A key is stored — leave blank to keep it.</p>
            )}
          </div>

          <div>
            <label htmlFor="model" className="block text-sm font-medium text-foreground mb-2">Model</label>
            <select
              id="model"
              value={model}
              onChange={e => setModel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              {currentProvider?.models.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleTest}
              disabled={(!apiKey.trim() && !hasStoredKey) || testing}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-muted border border-border text-foreground font-medium hover:bg-muted-foreground/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {testing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FlaskConical className="w-4 h-4" />
              )}
              Test Connection
            </button>

            <button
              onClick={handleSave}
              disabled={(!apiKey.trim() && !hasStoredKey) || saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>

          {testResult && (
            <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm ${
              testResult.success
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-600 border border-red-500/20'
            }`}>
              {testResult.success
                ? <CheckCircle2 className="w-4 h-4 shrink-0" />
                : <XCircle className="w-4 h-4 shrink-0" />
              }
              {testResult.message}
            </div>
          )}

          {saveResult && (
            <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm ${
              saveResult.success
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-600 border border-red-500/20'
            }`}>
              {saveResult.success
                ? <CheckCircle2 className="w-4 h-4 shrink-0" />
                : <XCircle className="w-4 h-4 shrink-0" />
              }
              {saveResult.message}
            </div>
          )}

          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
            <p className="text-sm text-amber-600 font-medium mb-1">How keys are used</p>
            <p className="text-sm text-muted-foreground">
              Your API key is encrypted at rest using AES-256-GCM and stored in our database. When you use AI features,
              the key is fetched from the server and used to call the provider API directly from your browser. We never
              log or share your API key.
            </p>
          </div>
        </div>

        {/* Privacy & Consent Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-indigo-500" />
            <h2 className="text-xl font-semibold text-foreground">Privacy & Consent</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Manage your data privacy preferences. You can grant or withdraw consent for each feature at any time.
            Withdrawal does not affect the lawfulness of processing based on consent before its withdrawal.
          </p>

          {consentLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading preferences...
            </div>
          ) : (
            <div className="space-y-4">
              {CONSENT_FEATURES.map(feature => {
                const status = getConsentStatus(consents, feature.id);
                const saving = consentSaving === feature.id;

                return (
                  <div
                    key={feature.id}
                    className="flex items-start justify-between p-4 rounded-xl bg-muted/50 border border-border"
                  >
                    <div className="flex-1 mr-4">
                      <p className="text-sm font-medium text-foreground">{feature.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{feature.description}</p>
                    </div>
                    <button
                      onClick={() => handleConsentToggle(feature.id, status !== true)}
                      disabled={saving}
                      aria-label={`Toggle ${feature.label}`}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                        saving ? 'opacity-50' : ''
                      } ${
                        status === true
                          ? 'bg-indigo-600'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition-transform ${
                          status === true ? 'translate-x-5' : 'translate-x-0'
                        } ${saving ? 'animate-pulse' : ''}`}
                      />
                    </button>
                  </div>
                );
              })}
              <p className="text-xs text-muted-foreground mt-2">
                Read our{' '}
                <a href="/privacy" className="text-indigo-500 hover:underline" target="_blank">
                  Privacy Policy
                </a>{' '}
                for details. Contact our DPO at{' '}
                <a href="mailto:dpo@sadhan.dev" className="text-indigo-500 hover:underline">dpo@sadhan.dev</a>.
              </p>
            </div>
          )}
        </div>

        {/* Compute Runners (BYOC) Section */}
        <div className="pt-8 border-t border-border">
          <ComputeSettings />
        </div>

        {/* Data Export Section */}
        <div className="pt-8 border-t border-border">
          <div className="flex items-center gap-2 mb-4">
            <Download className="w-5 h-5 text-accent" />
            <h2 className="text-xl font-semibold text-foreground">Export My Data</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Download a machine-readable copy of all your personal data stored with sadhan
            (per DPDP Act 2023 right to data portability).
          </p>
          {exportError && (
            <div className="mb-3 p-3 rounded-xl bg-red-500/5 border border-red-500/20 text-red-600 text-sm">
              {exportError}
            </div>
          )}
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent/10 text-accent border border-accent/20 font-medium hover:bg-accent/20 transition-colors"
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {exporting ? 'Preparing...' : 'Download Export'}
          </button>
        </div>

        {/* Account Deletion Section */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-2 mb-4">
            <Trash2 className="w-5 h-5 text-red-500" />
            <h2 className="text-xl font-semibold text-foreground">Delete Account</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Permanently delete your account and all associated data. Deletion is scheduled 48 hours out — you can cancel anytime before the purge runs.
            Data will be purged within 48 hours per DPDP Act 2023 requirements.
          </p>

          {deletionPending ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <p className="text-sm font-medium text-amber-600">Deletion scheduled</p>
              <p className="text-xs text-muted-foreground mt-1">
                Your data purges on {new Date(deletionPending.scheduled_for).toLocaleDateString()}. You can cancel anytime before then — nothing is deleted until the purge runs.
              </p>
              <button
                onClick={handleCancelDeletion}
                disabled={cancelling}
                className="mt-3 px-4 py-2 rounded-xl bg-muted text-foreground font-medium hover:bg-muted-foreground/10 transition-colors text-sm disabled:opacity-50"
              >
                {cancelling ? 'Cancelling…' : 'Cancel deletion request'}
              </button>
            </div>
          ) : !showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-600 border border-red-500/20 font-medium hover:bg-red-500/20 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete My Account
            </button>
          ) : (
            <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20">
              <div className="flex items-start gap-3 mb-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-600">Are you absolutely sure?</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    This schedules deletion in 48 hours — you can cancel anytime before the purge runs.
                    Type <strong>DELETE</strong> to confirm.
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={e => setDeleteConfirmText(e.target.value)}
                placeholder='Type "DELETE" to confirm'
                className="w-full px-4 py-2 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500/50 mb-3"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteConfirmText !== 'DELETE' || deleting}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  {deleting ? 'Scheduling…' : 'Schedule Deletion'}
                </button>
                <button
                  onClick={() => { setShowDeleteConfirm(false); setDeleteConfirmText(''); }}
                  className="px-4 py-2 rounded-xl bg-muted text-foreground font-medium hover:bg-muted-foreground/10 transition-colors text-sm"
                >
                  Cancel
                </button>
              </div>

              {deleteResult && (
                <div className={`flex items-center gap-2 mt-3 px-4 py-3 rounded-xl text-sm ${
                  deleteResult.success
                    ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-600 border border-red-500/20'
                }`}>
                  {deleteResult.success
                    ? <CheckCircle2 className="w-4 h-4 shrink-0" />
                    : <XCircle className="w-4 h-4 shrink-0" />
                  }
                  {deleteResult.message}
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-muted-foreground mt-3">
            For grievances, contact our DPO at{' '}
            <a href="mailto:dpo@sadhan.dev" className="text-indigo-500 hover:underline">dpo@sadhan.dev</a>.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
