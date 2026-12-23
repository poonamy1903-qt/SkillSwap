import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("skillswap_token")));

  const refreshProfile = useCallback(async () => {
    const { data } = await api.get("/users/me");
    setUser(data.user);
    setReviewSummary(data.reviewSummary || { averageRating: 0, totalReviews: 0 });
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("skillswap_token");
    setUser(null);
    setReviewSummary({ averageRating: 0, totalReviews: 0 });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("skillswap_token");
    if (!token) {
      setLoading(false);
      return;
    }

    refreshProfile()
      .catch(() => {
        logout();
      })
      .finally(() => {
        setLoading(false);
      });
  }, [refreshProfile, logout]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("skillswap:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("skillswap:unauthorized", handleUnauthorized);
  }, [logout]);

  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("skillswap_token", data.token);
    setUser(data.user);
    try {
      await refreshProfile();
    } catch {
      // Keep the signed-in user from login response if profile summary fetch fails
    }
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("skillswap_token", data.token);
    setUser(data.user);
    setReviewSummary({ averageRating: 0, totalReviews: 0 });
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        reviewSummary,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        setUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
