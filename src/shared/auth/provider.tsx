import { useEffect, useMemo, useState } from "react";
import type {
  CredentialsType,
  RegistrationType,
  ResponseHandlersType,
  UserType,
} from "./types";
import { authAPI } from "./api";
import { AuthContext } from "./authContext";
// import { AuthContext } from "./authContext";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    authAPI
      .me()
      .then((session) => {
        setUser(session);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, []);

  const login = ({
    onSuccess,
    onError,
    credentials,
  }: ResponseHandlersType & { credentials: CredentialsType }) => {
    authAPI
      .login(credentials)
      .then((session) => {
        console.log("session", session);
        authAPI.me().then((session) => {
          console.log("session me", session);
          setUser(session);
          if (onSuccess) {
            onSuccess();
          }
        });
      })
      .catch((err) => {
        if (err instanceof Error && onError) {
          onError(err);
        }
      });
  };

  const register = ({
    onSuccess,
    onError,
    registrationData,
  }: ResponseHandlersType & { registrationData: RegistrationType }) => {
    authAPI
      .registration(registrationData)
      .then(() => {
        if (onSuccess) {
          onSuccess();
        }
      })
      .catch((err) => {
        if (err instanceof Error && onError) {
          onError(err);
        }
      });
  };

  const changePassword = ({
    onSuccess,
    onError,
    password,
  }: ResponseHandlersType & { password: string }) => {
    authAPI
      .changePassword(password)
      .then(() => {
        if (onSuccess) {
          onSuccess();
        }
      })
      .catch((err) => {
        if (err instanceof Error && onError) {
          onError(err);
        }
      });
  };

  const logout = (args?: ResponseHandlersType) => {
    authAPI
      .logout()
      .then(() => {
        if (args?.onSuccess) {
          args.onSuccess();
        }
      })
      .catch((err) => {
        if (err instanceof Error && args?.onError) {
          args.onError(err);
        }
      });
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      login,
      register,
      logout,
      isLoading,
      changePassword,
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
