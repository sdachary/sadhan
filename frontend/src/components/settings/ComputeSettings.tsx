import { useState, useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Loader2, Plus, Trash2, RotateCcw, Play, Pause, Copy, Check, AlertTriangle, Clock, ChevronDown, ChevronUp, RefreshCw, XCircle, CheckCircle2 } from "lucide-react";

interface Runner {
  id: string;
  name: string;
  status: 'active' | 'disabled';
  last_seen_at: string | null;
  created_at: string;
  token?: string;
  warning?: string;
}

interface ScanJob {
  id: string;
  status: 'queued' | 'claimed' | 'running' | 'done' | 'failed';
  prefs: { role: string; location: string; skills: string[] };
  result_ids: string[];
  error: string | null;
  created_at: string;
  finished_at: string | null;
}

export function ComputeSettings() {
  const { user, loading: authLoading } = useAuth();
  const [runners, setRunners] = useState<Runner[]>([]);
  const [jobs, setJobs] = useState<ScanJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [showToken, setShowToken] = useState<{ runnerId: string; token: string; warning: string } | null>(null);
  const [newRunnerName, setNewRunnerName] = useState('');
  const [creating, setCreating] = useState(false);
  const [creatingError, setCreatingError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [expandedRunner, setExpandedRunner] = useState<string | null>(null);
  const [retrying, setRetrying] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      setTimeout(() => setLoading(false));
      return;
    }
    if (!user) return;

    const fetchData = async () => {
      try {
        const [runnersRes, jobsRes] = await Promise.all([
          fetch('/api/compute/runners'),
          fetch('/api/scan/jobs'),
        ]);
        const runnersJson = await runnersRes.json();
        const jobsJson = await jobsRes.json();
        if (runnersJson.success) setRunners(runnersJson.runners);
        if (jobsJson.success) setJobs(jobsJson.jobs);
      } catch (err) {
        console.error('Failed to fetch compute settings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading]);

  const handleCreateRunner = async () => {
    if (!newRunnerName.trim()) return;
    setCreating(true);
    setCreatingError(null);
    try {
      const res = await fetch('/api/compute/runners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newRunnerName.trim() }),
      });
      const json = await res.json();
      if (json.success) {
        setShowToken({ runnerId: json.runner.id, token: json.runner.token, warning: json.warning });
        setRunners(prev => [...prev, { ...json.runner, token: undefined }]);
        setNewRunnerName('');
      } else {
        setCreatingError(json.error || 'Failed to create runner');
      }
    } catch (err) {
      setCreatingError('Network error');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateRunner = async (runnerId: string, updates: { name?: string; status?: 'active' | 'disabled'; rotateToken?: boolean }) => {
    setUpdating(runnerId);
    try {
      const res = await fetch(`/api/compute/runners/${runnerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const json = await res.json();
      if (json.success) {
        if (updates.rotateToken && json.runner.token) {
          setShowToken({ runnerId, token: json.runner.token, warning: json.warning });
        }
        setRunners(prev => prev.map(r => r.id === runnerId ? { ...r, ...json.runner, token: undefined } : r));
      } else {
        alert(json.error || 'Failed to update runner');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setUpdating(null);
    }
  };

  const handleDeleteRunner = async (runnerId: string) => {
    if (!confirm('Delete this runner? This cannot be undone.')) return;
    setDeleting(runnerId);
    try {
      const res = await fetch(`/api/compute/runners/${runnerId}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (json.success) {
        setRunners(prev => prev.filter(r => r.id !== runnerId));
      } else {
        alert(json.error || 'Failed to delete runner');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setDeleting(null);
    }
  };

  const handleRetryJob = async (jobId: string, prefs: ScanJob['prefs']) => {
    setRetrying(jobId);
    try {
      const res = await fetch('/api/scan/enqueue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefs }),
      });
      const json = await res.json();
      if (json.success) {
        const res2 = await fetch('/api/scan/jobs');
        const json2 = await res2.json();
        if (json2.success) setJobs(json2.jobs);
      } else {
        alert(json.error || 'Failed to retry job');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setRetrying(null);
    }
  };

  const formatRelative = (dateStr: string | null) => {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const statusBadge = (status: string) => {
    const config: Record<string, { bg: string; text: string; icon: any }> = {
      active: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', icon: CheckCircle2 },
      disabled: { bg: 'bg-gray-500/10', text: 'text-gray-600', icon: XCircle },
      queued: { bg: 'bg-blue-500/10', text: 'text-blue-600', icon: Clock },
      claimed: { bg: 'bg-amber-500/10', text: 'text-amber-600', icon: Play },
      running: { bg: 'bg-indigo-500/10', text: 'text-indigo-600', icon: Loader2 },
      done: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', icon: CheckCircle2 },
      failed: { bg: 'bg-red-500/10', text: 'text-red-600', icon: XCircle },
    };
    const c = config[status] || config.disabled;
    const Icon = c.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
        <Icon className="w-3 h-3" />
        {status}
      </span>
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Play className="w-5 h-5 text-indigo-500" />
          <h2 className="text-xl font-semibold text-foreground">Compute Runners (BYOC)</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Connect your own compute (laptop, VM, Fly.io, Koyeb) to run heavy job scans. Runners poll for work — no inbound ports needed.
        </p>
      </div>

      {/* Enroll Runner */}
      <div className="rounded-xl bg-muted/50 border border-border p-6 space-y-4">
        <h3 className="text-lg font-medium text-foreground">Enroll New Runner</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newRunnerName}
            onChange={e => setNewRunnerName(e.target.value)}
            placeholder="Runner name (e.g., laptop, fly-worker-1)"
            className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            disabled={creating}
          />
          <button
            onClick={handleCreateRunner}
            disabled={!newRunnerName.trim() || creating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {creating ? 'Creating...' : 'Create Runner'}
          </button>
        </div>
        {creatingError && (
          <p className="text-sm text-red-600">{creatingError}</p>
        )}
      </div>

      {/* Token Display */}
      {showToken && (
        <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-6 space-y-4 animate-in fade-in">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-600">{showToken.warning}</p>
              <p className="text-xs text-muted-foreground mt-1">Copy it now — you won't see it again.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm font-mono text-foreground break-all">
              {showToken.token}
            </code>
            <button
              onClick={() => copyToClipboard(showToken.token)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted border border-border text-foreground font-medium hover:bg-muted-foreground/10 transition-colors"
            >
              <Copy className="w-4 h-4" />
              Copy
            </button>
          </div>
          <button
            onClick={() => setShowToken(null)}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            I've stored it, hide token
          </button>
        </div>
      )}

      {/* Runners List */}
      <div>
        <h3 className="text-lg font-medium text-foreground mb-4">Your Runners</h3>
        {runners.length === 0 ? (
          <div className="rounded-xl bg-muted/50 border border-border p-8 text-center">
            <p className="text-muted-foreground">No runners yet. Create one above to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {runners.map(runner => (
              <div
                key={runner.id}
                className="rounded-xl bg-muted/50 border border-border p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium text-foreground">{runner.name}</h4>
                    {statusBadge(runner.status)}
                  </div>
                  <button
                    onClick={() => setExpandedRunner(expandedRunner === runner.id ? null : runner.id)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                  >
                    {expandedRunner === runner.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>

                {expandedRunner === runner.id && (
                  <div className="space-y-3 pt-2 border-t border-border">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Status</p>
                        <p className="font-medium">{runner.status}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Last Seen</p>
                        <p className="font-medium">{formatRelative(runner.last_seen_at)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Created</p>
                        <p className="font-medium">{formatRelative(runner.created_at)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">ID</p>
                        <p className="font-mono text-xs text-muted-foreground break-all">{runner.id}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleUpdateRunner(runner.id, { status: runner.status === 'active' ? 'disabled' : 'active' })}
                        disabled={updating === runner.id}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                          runner.status === 'active'
                            ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20 hover:bg-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500/20'
                        } disabled:opacity-50`}
                      >
                        {runner.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        {runner.status === 'active' ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        onClick={() => handleUpdateRunner(runner.id, { rotateToken: true })}
                        disabled={updating === runner.id}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20 text-sm font-medium hover:bg-blue-500/20 transition-colors disabled:opacity-50"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Rotate Token
                      </button>
                      <button
                        onClick={() => handleDeleteRunner(runner.id)}
                        disabled={deleting === runner.id}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 text-red-600 border border-red-500/20 text-sm font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>

                    <div className="bg-background/50 rounded-lg p-3 text-xs">
                      <p className="text-muted-foreground mb-2">Runner poll endpoints:</p>
                      <code className="block font-mono text-foreground break-all">
                        {typeof window !== 'undefined' ? window.location.origin : ''}/api/scan/claim
                      </code>
                      <code className="block font-mono text-foreground break-all mt-1">
                        {typeof window !== 'undefined' ? window.location.origin : ''}/api/scan/report
                      </code>
                      <p className="text-muted-foreground mt-2">Header: <code className="font-mono">Authorization: Bearer {'<token>'}</code></p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scan Jobs */}
      <div>
        <h3 className="text-lg font-medium text-foreground mb-4">Recent Scan Jobs</h3>
        {jobs.length === 0 ? (
          <div className="rounded-xl bg-muted/50 border border-border p-8 text-center">
            <p className="text-muted-foreground">No scan jobs yet. Enqueue a scan from the dashboard to see jobs here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <div key={job.id} className="rounded-xl bg-muted/50 border border-border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {statusBadge(job.status)}
                    <span className="font-mono text-xs text-muted-foreground">{job.id.slice(0, 8)}...</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatRelative(job.created_at)}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  <span className="font-medium">Role:</span> {job.prefs.role || '—'} |{' '}
                  <span className="font-medium">Location:</span> {job.prefs.location || '—'} |{' '}
                  <span className="font-medium">Skills:</span> {job.prefs.skills.length ? job.prefs.skills.join(', ') : '—'}
                </div>
                {job.status === 'failed' && (
                  <div className="text-sm text-red-600 bg-red-500/5 rounded-lg p-2">
                    Error: {job.error}
                  </div>
                )}
                {job.status === 'done' && (
                  <div className="text-sm text-emerald-600">
                    Ingested {job.result_ids.length} job listing(s)
                  </div>
                )}
                {job.status === 'failed' && (
                  <button
                    onClick={() => handleRetryJob(job.id, job.prefs)}
                    disabled={retrying === job.id}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-sm font-medium hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
                  >
                    {retrying === job.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                    Retry
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}