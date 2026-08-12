// src/contexts/AuthContextProvider.jsx
import { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "../axiosClient";

const StateContext = createContext({
  user: null,
  token: null,
  isAdmin: false,
  setUser: () => {},
  setToken: () => {},
  setIsAdmin: () => {},
});

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, _setToken] = useState(localStorage.getItem("ACCESS_TOKEN"));
  const [isAdmin, setIsAdmin] = useState(false);

  const setToken = (token) => {
    _setToken(token);
    if (token) {
      localStorage.setItem("ACCESS_TOKEN", token);
    } else {
      localStorage.removeItem("ACCESS_TOKEN");
    }
  };

  // Fetches user details from FastAPI /auth/me
  const getMe = () => {
    axiosClient
      .get("/auth/me")
      .then(({ data }) => {
        setUser(data); // Assuming FastAPI returns { id, name, email, is_active, is_admin }
        if (data.is_admin) {
          setIsAdmin(true);
        }
      })
      .catch((error) => {
        console.error("Token invalid or expired", error);
        setToken(null);
        setUser(null);
      });
  };

  // Run getMe when token changes
  useEffect(() => {
    if (token) {
      getMe();
    }
  }, [token]);

  // Listen for forced logout from Axios Interceptor
  useEffect(() => {
    const handleLogout = () => {
      setToken(null);
      setUser(null);
      setIsAdmin(false);
      window.location.href = "/login";
    };

    window.addEventListener("forceLogout", handleLogout);
    return () => window.removeEventListener("forceLogout", handleLogout);
  }, []);

  return (
    <StateContext.Provider
      value={{ user, token, isAdmin, setUser, setToken, setIsAdmin }}
    >
      {children}
    </StateContext.Provider>
  );
};

export const useAuthContextProvider = () => useContext(StateContext);
