"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Loader2, Clock } from "lucide-react";

interface Approval {
  id: string;
  job_id: string;
  job_title: string;
  company: string;
  status: string;
  created_at: string;
}

export function PendingApprovals() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    const fetchApprovals = async () => {
      try {
        const res = await fetch("/api/approvals?status=pending");
        if (res.ok) {
          const data = await res.json();
          setApprovals(data.data || []);
        } else {
          setApprovals([]);
        }
      } catch (err) {
        console.error("Failed to fetch approvals:", err);
        setApprovals([]);
      } finally {
        setLoading(false);
      }
    };

    fetchApprovals();
  }, []);

  const handleAction = async (id: string, action: "approved" | "rejected") => {
    setProcessing(id);
    try {
      const res = await fetch(`/api/approvals/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: action }),
      });

      if (res.ok) {
        setApprovals((prev) => prev.filter((a) => a.id !== id));
      }
    } catch (err) {
      console.error("Failed to process approval:", err);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-muted rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Pending Approvals
          </h2>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (approvals.length === 0) {
    return (
      <div className="bg-muted rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Pending Approvals
          </h2>
        </div>
        <div className="text-center py-12">
          <CheckCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-foreground mb-2">All caught up!</p>
          <p className="text-sm text-muted-foreground">
            No pending items need your approval
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-muted rounded-2xl p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Pending Approvals
          </h2>
        </div>
        <span className="px-2 py-1 bg-amber-500/20 text-amber-400 text-xs font-medium rounded-full">
          {approvals.length} pending
        </span>
      </div>

      <div className="space-y-3">
        {approvals.map((approval) => (
          <div
            key={approval.id}
            className="p-4 rounded-xl border border-border bg-background/50"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground">
                  {approval.job_title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {approval.company}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAction(approval.id, "approved")}
                  disabled={processing === approval.id}
                  className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
                >
                  {processing === approval.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => handleAction(approval.id, "rejected")}
                  disabled={processing === approval.id}
                  className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}