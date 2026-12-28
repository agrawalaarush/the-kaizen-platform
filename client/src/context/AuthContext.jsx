import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  getCurrentUser,
} from "../services/authService";

const AuthContext = createContext();

export function AuthProvider({
  children,
}) {
  const [user, setUser] =
    useState(null);

  const [inactiveInfo, setInactiveInfo] =
    useState(null);

  const [loading, setLoading] =
    useState(() =>
      Boolean(localStorage.getItem("token"))
    );

  useEffect(() => {
    const loadUser =
      async () => {
        const token =
          localStorage.getItem(
            "token"
          );

        if (!token) return;

        try {
          const data =
            await getCurrentUser(
              token
            );

          setUser(data.user);
        } catch (error) {
          console.error(error);

          if (
            error.response?.data?.inactive
          ) {
            setInactiveInfo({
              message:
                error.response.data.message,
              adminEmail:
                error.response.data.adminEmail,
            });

            return;
          }

          // Keep the session when the server is only temporarily unreachable.
          if (error.response?.status === 401) {
            localStorage.removeItem(
              "token"
            );
          }

          setUser(null);
        } finally {
          setLoading(false);
        }
      };

    loadUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        setUser,
        inactiveInfo,
        setInactiveInfo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(
    AuthContext
  );
}