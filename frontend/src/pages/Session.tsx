import { Link } from "react-router-dom";
import { ShieldCheck, User, LogOut, ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export default function SessionPage() {
  const { user, profile, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="w-9 h-9 rounded-full bg-muted animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8 transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="text-sm font-mono uppercase tracking-widest">Back</span>
          </Link>
          <div className="bg-muted border border-border rounded-xl p-8">
            <ShieldCheck className="w-8 h-8 text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">No active session</h1>
            <p className="text-muted-foreground mb-6">You are not signed in. Sign in to continue.</p>
            <Link
              to="/login"
              className="inline-block w-full text-center bg-accent text-accent-foreground py-3 rounded-lg font-medium hover:bg-accent/90 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const displayName = profile?.name || user.name || user.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          <span className="text-sm font-mono uppercase tracking-widest">Back</span>
        </Link>
        <div className="bg-muted border border-border rounded-xl p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="text-lg font-semibold text-foreground">{displayName}</div>
              <div className="text-sm text-muted-foreground">{user.email}</div>
            </div>
          </div>
          <div className="border-t border-border my-4" />
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between items-center gap-4">
              <dt className="text-muted-foreground font-mono uppercase tracking-widest text-xs">Status</dt>
              <dd className="text-emerald-500 font-medium">Active</dd>
            </div>
            <div className="flex justify-between items-center gap-4">
              <dt className="text-muted-foreground font-mono uppercase tracking-widest text-xs">User ID</dt>
              <dd className="text-foreground font-mono text-xs truncate max-w-[16rem]">{user.id}</dd>
            </div>
          </dl>
          <button
            onClick={signOut}
            className="w-full mt-6 flex items-center justify-center gap-2 py-3 rounded-lg border border-border text-red-500 hover:bg-red-50 transition-colors font-medium"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
