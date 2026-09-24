
import { createContext, useContext, useEffect, useState } from "react";

interface User {
  id: string;
  email?: string;
  name?: string;
}

interface Profile {
  id?: string;
  name?: string;
  email?: string;
  user_id?: string;
  is_active?: boolean;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTHED_FLAG = 'sadhan_authed';
const USER_KEY = 'sadhan_user';

function isAuthedFlag(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(AUTHED_FLAG) === '1';
}

function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredUser);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (): Promise<boolean> => {
    try {
      // ponytail: cookie-only — the httpOnly session cookie authenticates;
      // no token ever touches JS or the network from here.
      const res = await fetch("/api/profile");
      const data = await res.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        return true;
      } else {
        setProfile(null);
        return false;
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      return false;
    }
  };

  useEffect(() => {
    try { localStorage.removeItem('sadhan_token'); } catch { /* legacy token purge */ }
    const storedUser = getStoredUser();

    if (isAuthedFlag() && storedUser) {
      fetchProfile().then((ok) => {
        if (!ok) {
          localStorage.removeItem(AUTHED_FLAG);
          localStorage.removeItem(USER_KEY);
          setUser(null);
          setProfile(null);
        }
      });
    }
    setLoading(false);
  }, []);

  const signOut = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "signOut" }),
    }).catch(() => {});
    localStorage.removeItem(AUTHED_FLAG);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      signOut,
      refreshProfile: () => user ? fetchProfile() : Promise.resolve(false)
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
