
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

// Initial website loader: 1.5 seconds
const MIN_INITIAL_LOADER_TIME = 900;

// Login loader: 1.2 seconds
const MIN_LOGIN_LOADER_TIME = 900;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authActionLoading, setAuthActionLoading] = useState(false);

  // Check existing login session
  const refreshUser = useCallback(async () => {
    const startTime = Date.now();

    const waitForMinimumTime = async (minimumTime) => {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = minimumTime - elapsedTime;

      if (remainingTime > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, remainingTime);
        });
      }
    };

    const token = localStorage.getItem("hims_token");

    if (!token) {
      setUser(null);

      await waitForMinimumTime(MIN_INITIAL_LOADER_TIME);

      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/auth/me");
      setUser(response.data.user);
    } catch (error) {
      localStorage.removeItem("hims_token");
      setUser(null);
    } finally {
      await waitForMinimumTime(MIN_INITIAL_LOADER_TIME);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login
  const login = async (email, password) => {
    setAuthActionLoading(true);

    const loaderStartTime = Date.now();

    try {
      const response = await api.post("/auth/login", {
        email,
        password
      });

      const { token, user: loggedInUser } = response.data;

      localStorage.setItem("hims_token", token);
      setUser(loggedInUser);

      const elapsedTime = Date.now() - loaderStartTime;
      const remainingTime = MIN_LOGIN_LOADER_TIME - elapsedTime;

      if (remainingTime > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, remainingTime);
        });
      }

      return loggedInUser;
    } catch (error) {
      setAuthActionLoading(false);
      throw error;
    }
  };

  // Hide loader after successful navigation
  const finishAuthTransition = () => {
    setAuthActionLoading(false);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("hims_token");
    setUser(null);
    setAuthActionLoading(false);
  };

  const value = {
    user,
    loading,
    authActionLoading,
    isAuthenticated: Boolean(user),
    login,
    logout,
    refreshUser,
    finishAuthTransition
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
