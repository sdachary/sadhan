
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

const TOKEN_KEY = 'sadhan_token';
const USER_KEY = 'sadhan_user';

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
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

  const fetchProfile = async (userId: string): Promise<boolean> => {
    try {
      const token = getStoredToken();
      const res = await fetch("/api/profile", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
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

  const updateCookie = (token: string | null) => {
    if (token) {
      document.cookie = `sadhan_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax; Secure`;
    } else {
      document.cookie = 'sadhan_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure';
    }
  };

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = getStoredUser();

    if (token && storedUser) {
      setUser(storedUser);
      updateCookie(token);
      fetchProfile(storedUser.id).then((ok) => {
        if (!ok) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          setUser(null);
          setProfile(null);
          updateCookie(null);
        }
      });
    }
    setLoading(false);
  }, []);

  const signOut = async () => {
    const token = getStoredToken();
    if (token) {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signOut", token }),
      }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setProfile(null);
    updateCookie(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      signOut,
      refreshProfile: () => user ? fetchProfile(user.id) : Promise.resolve(false)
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
