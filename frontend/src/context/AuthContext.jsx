import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

function getStoredUser() {
  return JSON.parse(localStorage.getItem("iuStoreUser") || "null");
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(getStoredUser);

  function setUser(userData) {
    localStorage.setItem("iuStoreUser", JSON.stringify(userData));
    setUserState(userData);
  }

  function logout() {
    localStorage.removeItem("iuStoreUser");
    setUserState(null);
  }

  const value = useMemo(() => ({ logout, setUser, user }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
