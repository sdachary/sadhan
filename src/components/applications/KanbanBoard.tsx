'use client';

import { useState } from "react";
import { Eye, Clock, Briefcase, CheckCircle, XCircle, MapPin } from "lucide-react";

interface Application {
  id: string;
  company_name: string;
  job_title: string;
  job_url: string | null;
  status: string;
  applied_at: string;
  location: string | null;
  match_score: number | null;
}

const COLUMNS = [
  { key: "FOUND", label: "Sourced", icon: <Eye className="w-4 h-4" />, color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  { key: "APPLIED", label: "Applied", icon: <Clock className="w-4 h-4" />, color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { key: "INTERVIEW", label: "Interview", icon: <Briefcase className="w-4 h-4" />, color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  { key: "OFFER", label: "Offer", icon: <CheckCircle className="w-4 h-4" />, color: "bg-green-500/20 text-green-400 border-green-500/30" },
  { key: "REJECTED", label: "Rejected", icon: <XCircle className="w-4 h-4" />, color: "bg-red-500/20 text-red-400 border-red-500/30" },
];

export default function KanbanBoard({
  applications,
  onStatusChange,
}: {
  applications: Application[];
  onStatusChange: (id: string, newStatus: string) => void;
}) {
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);

  const getColumnApps = (status: string) =>
    applications.filter((a) => a.status === status);

  const handleDragStart = (e: React.DragEvent, appId: string) => {
    e.dataTransfer.setData("text/plain", appId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, colKey: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverCol(colKey);
  };

  const handleDragLeave = () => setDragOverCol(null);

  const handleDrop = (e: React.DragEvent, colKey: string) => {
    e.preventDefault();
    setDragOverCol(null);
    const appId = e.dataTransfer.getData("text/plain");
    if (appId) onStatusChange(appId, colKey);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: "60vh" }}>
      {COLUMNS.map((col) => {
        const apps = getColumnApps(col.key);
        const isOver = dragOverCol === col.key;
        return (
          <div
            key={col.key}
            onDragOver={(e) => handleDragOver(e, col.key)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.key)}
            className={`flex-shrink-0 w-72 bg-muted/50 rounded-xl border transition-colors ${
              isOver ? "border-accent bg-accent-soft" : "border-border"
            }`}
          >
            <div className={`flex items-center gap-2 px-4 py-3 border-b border-border rounded-t-xl ${col.color.split(" ").slice(2).join(" ")}`}>
              {col.icon}
              <span className="font-semibold text-sm">{col.label}</span>
              <span className="ml-auto text-xs font-medium opacity-60">{apps.length}</span>
            </div>
            <div className="p-3 space-y-2">
              {apps.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-8">Drop cards here</p>
              )}
              {apps.map((app) => (
                <div
                  key={app.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, app.id)}
                  className="bg-background border border-border rounded-lg p-3 cursor-grab active:cursor-grabbing hover:shadow-sm transition-shadow"
                >
                  <div className="text-sm font-semibold text-foreground truncate">{app.job_title}</div>
                  <div className="text-xs text-muted-foreground truncate mt-0.5">{app.company_name}</div>
                  {app.location && (
                    <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      {app.location}
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-muted-foreground">
                      {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : ""}
                    </span>
                    {app.match_score !== null && (
                      <span className="text-[10px] font-medium text-accent">{app.match_score}%</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
