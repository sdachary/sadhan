
import { useState } from "react";
import { GitBranch, Loader2, CheckCircle2, XCircle, MapPin, Building2, Star, GitFork, Activity } from "lucide-react";
import type { GitHubProfile } from "@/lib/types/shared";

interface Props {
  onEnriched: (skills: string[], roles: string[]) => void;
}

export function GitHubEnrich({ onEnriched }: Props) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [error, setError] = useState('');
  const [_selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set());

  const handleEnrich = async () => {
    if (!username.trim()) return;
    setLoading(true);
    setError('');
    setProfile(null);

    try {
      const res = await fetch('/api/profile/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ githubUsername: username.trim() }),
      });
      const json = await res.json();

      if (!json.success) {
        setError(json.error || 'Failed to fetch profile');
        return;
      }

      const { github, inferredSkills, inferredRoles } = json.data;
      setProfile(github);
      setSelectedSkills(new Set(inferredSkills));
      onEnriched(inferredSkills, inferredRoles);
    } catch {
      setError('Network error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleEnrich()}
            placeholder="GitHub username (e.g., octocat)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>
        <button
          onClick={handleEnrich}
          disabled={!username.trim() || loading}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitBranch className="w-4 h-4" />}
          {loading ? 'Fetching...' : 'Import'}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-200">
          <XCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {profile && (
        <div className="bg-muted rounded-xl p-4 border border-border space-y-4">
          <div className="flex items-center gap-4">
            
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <p className="font-semibold text-foreground">{profile.name}</p>
              {profile.bio && <p className="text-sm text-muted-foreground">{profile.bio}</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            {profile.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{profile.location}</span>}
            {profile.company && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{profile.company}</span>}
            <span className="flex items-center gap-1"><Star className="w-3 h-3" />{profile.totalStars} stars</span>
            <span className="flex items-center gap-1"><GitFork className="w-3 h-3" />{profile.totalForks} forks</span>
            <span className="flex items-center gap-1"><Activity className="w-3 h-3" />{profile.totalContributions} recent contributions</span>
          </div>

          {profile.topLanguages.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Top Languages</p>
              <div className="flex flex-wrap gap-2">
                {profile.topLanguages.map(lang => (
                  <span key={lang} className="px-2 py-1 rounded-md bg-indigo-100 text-indigo-700 text-xs font-medium">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
            Profile imported. Skills ready for setup.
          </div>
        </div>
      )}
    </div>
  );
}
