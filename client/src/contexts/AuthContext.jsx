import React, { createContext, useContext, useEffect, useState } from "react";
import { getSession, logout as logoutRequest } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getSession();
        setUser(data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const logout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    setUser,
    isLoading,
    isAuth: user !== null,
    isAdmin: user?.role === "admin",
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
