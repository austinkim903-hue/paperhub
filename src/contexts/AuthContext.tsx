import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AuthError, User as SupabaseUser } from "@supabase/supabase-js";
import { kenyanUniversities } from "@/data/universities";
import { supabase } from "@/lib/supabase";

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  university: string;
  createdAt: Date;
}

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
}

interface UniversityOption {
  id: string;
  name: string;
  shortName: string;
  type: string;
}

interface AuthContextType {
  user: AppUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  universities: UniversityOption[];
  signUp: (email: string, password: string, name: string, university: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [universities, setUniversities] = useState<UniversityOption[]>(kenyanUniversities);

  useEffect(() => {
    let mounted = true;

    async function loadUniversities() {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, short_name, type")
        .order("name", { ascending: true });

      if (!mounted || error || !data) {
        if (error) {
          console.error("Error loading categories:", error);
        }
        return;
      }

      const dbUniversities: UniversityOption[] = data.map((category) => ({
        id: category.id,
        name: category.name,
        shortName: category.short_name || category.name.slice(0, 4).toUpperCase(),
        type: category.type || "user-added",
      }));

      const defaultIds = new Set(kenyanUniversities.map((u) => u.id));
      const defaultNames = new Set(kenyanUniversities.map((u) => u.name.toLowerCase()));
      const uniqueNew = dbUniversities.filter(
        (u) => !defaultIds.has(u.id) && !defaultNames.has(u.name.toLowerCase())
      );

      setUniversities([...kenyanUniversities, ...uniqueNew]);
    }

    void loadUniversities();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function hydrateFromAuthUser(authUser: SupabaseUser | null) {
      if (!mounted) return;

      if (!authUser) {
        setUser(null);
        setUserProfile(null);
        setLoading(false);
        return;
      }

      setUser(mapSupabaseUser(authUser));

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, university, created_at")
        .eq("id", authUser.id)
        .maybeSingle();

      if (!mounted) return;

      if (error) {
        console.error("Error loading profile:", error);
      }

      setUserProfile({
        uid: authUser.id,
        email: profile?.email || authUser.email || "",
        name:
          profile?.full_name ||
          (authUser.user_metadata?.display_name as string | undefined) ||
          (authUser.user_metadata?.full_name as string | undefined) ||
          "",
        university: profile?.university || "",
        createdAt: profile?.created_at ? new Date(profile.created_at) : new Date(),
      });

      setLoading(false);
    }

    async function bootstrapSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error("Error reading auth session:", error);
      }
      await hydrateFromAuthUser(data.session?.user ?? null);
    }

    void bootstrapSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void hydrateFromAuthUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const addUniversityToSupabase = async (universityName: string) => {
    const normalized = universityName.trim();
    if (!normalized) return;

    const existing = universities.find((u) => u.name.toLowerCase() === normalized.toLowerCase());
    if (existing) return;

    const shortName = normalized
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 8);

    const { data, error } = await supabase
      .from("categories")
      .upsert(
        {
          name: normalized,
          short_name: shortName,
          type: "user-added",
        },
        { onConflict: "name" }
      )
      .select("id, name, short_name, type")
      .single();

    if (error || !data) {
      if (error) {
        console.error("Error adding category:", error);
      }
      return;
    }

    setUniversities((prev) => {
      if (prev.some((u) => u.name.toLowerCase() === data.name.toLowerCase())) {
        return prev;
      }
      return [
        ...prev,
        {
          id: data.id,
          name: data.name,
          shortName: data.short_name || data.name.slice(0, 4).toUpperCase(),
          type: data.type || "user-added",
        },
      ];
    });
  };

  const signUp = async (email: string, password: string, name: string, university: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    const trimmedUniversity = university.trim();

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          display_name: trimmedName,
          university: trimmedUniversity,
        },
      },
    });

    if (error) {
      throw mapAuthError(error, "signup");
    }

    if (!data.user) {
      throw withCode(new Error("Signup succeeded but no user was returned."), "auth/signup-failed");
    }

    const sessionUser = data.session?.user;
    if (sessionUser) {
      setUser(mapSupabaseUser(sessionUser));
      setUserProfile({
        uid: sessionUser.id,
        email: normalizedEmail,
        name: trimmedName,
        university: trimmedUniversity,
        createdAt: new Date(),
      });
      void addUniversityToSupabase(trimmedUniversity);
      return;
    }

    // If no session was returned, try immediate password sign-in.
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (loginError) {
      throw mapAuthError(loginError, "login");
    }

    if (loginData.user) {
      setUser(mapSupabaseUser(loginData.user));
      setUserProfile({
        uid: loginData.user.id,
        email: normalizedEmail,
        name: trimmedName,
        university: trimmedUniversity,
        createdAt: new Date(),
      });
      void addUniversityToSupabase(trimmedUniversity);
      return;
    }

    throw withCode(new Error("Signup succeeded but login session was not created."), "auth/signup-failed");
  };

  const login = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error) {
      throw mapAuthError(error, "login");
    }

    if (data.user) {
      setUser(mapSupabaseUser(data.user));
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw withCode(new Error(error.message), "auth/logout-failed");
    }
    setUser(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        universities,
        signUp,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

function mapSupabaseUser(supabaseUser: SupabaseUser): AppUser {
  const displayName =
    (supabaseUser.user_metadata?.display_name as string | undefined) ||
    (supabaseUser.user_metadata?.full_name as string | undefined) ||
    "";

  return {
    uid: supabaseUser.id,
    email: supabaseUser.email || "",
    displayName,
  };
}

function mapAuthError(error: AuthError, action: "signup" | "login") {
  const message = error.message.toLowerCase();

  if (message.includes("user already registered")) {
    return withCode(new Error("An account with this email already exists."), "auth/email-already-in-use");
  }

  if (message.includes("invalid login credentials")) {
    if (action === "login") {
      return withCode(new Error("Invalid email or password."), "auth/invalid-credential");
    }
  }

  if (message.includes("email not confirmed")) {
    return withCode(new Error("Please confirm your email before signing in."), "auth/email-not-confirmed");
  }

  if (message.includes("password should be at least")) {
    return withCode(new Error("Password is too weak."), "auth/weak-password");
  }

  if (message.includes("security purposes") || message.includes("only request this after")) {
    return withCode(new Error("Too many attempts. Please wait and try again."), "auth/too-many-requests");
  }

  if (message.includes("invalid email")) {
    return withCode(new Error("Invalid email address."), "auth/invalid-email");
  }

  return withCode(new Error(error.message), `auth/${action}-failed`);
}

function withCode(error: Error, code: string) {
  return Object.assign(error, { code });
}
