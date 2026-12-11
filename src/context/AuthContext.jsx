import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authService } from "../services";
import { TOKEN_KEY, USER_KEY } from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readUser);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener("whosabi:logout", logout);
    return () => window.removeEventListener("whosabi:logout", logout);
  }, [logout]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    const accessToken = data?.accessToken || data?.token;
    if (!accessToken)
      throw new Error("Login succeeded but no access token was returned.");
    localStorage.setItem(TOKEN_KEY, accessToken);
    if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(accessToken);
    setUser(data.user || null);
    return data.user;
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: !!token,
      isAdmin: user?.role === "admin",
      login,
      logout,
    }),
    [token, user, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
