import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest, clearAuthStorage } from "../api/client";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("access_token")));

  useEffect(() => {
    const handleExpired = () => {
      clearAuthStorage();
      setToken(null);
      setUser(null);
      setLoading(false);
    };

    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const me = await apiRequest("/auth/me");
        if (!active) return;
        setUser(me);
        localStorage.setItem("user", JSON.stringify(me));
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          clearAuthStorage();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [token]);

  function login(accessToken, userData) {
    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  }

  async function logout() {
    try {
      if (token) {
        await apiRequest("/auth/logout", { method: "POST" });
      }
    } catch {
      // Tetap hapus sesi lokal meskipun server sedang tidak aktif
    } finally {
      clearAuthStorage();
      setToken(null);
      setUser(null);
    }
  }

  const value = {
    token,
    user,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return ctx;
}
