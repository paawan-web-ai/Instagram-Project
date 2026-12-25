import { useCallback, useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import { login, register, getMe } from "../services/auth.api";

export const useAuth = () => {
  const context = useContext(AuthContext);

  const { user, setuser, loading, setloading } = context;

  const handleLogin = async (identifier, password) => {
    setloading(true);

    const response = await login(identifier, password);

    setuser(response.user);

    setloading(false);
  };

  const handleRegister = async (username, email, password) => {
    setloading(true);

    const response = await register(username, email, password);

    setuser(response.user);

    setloading(false);
  };

  const handleGetMe = useCallback(async () => {
    try {
      const response = await getMe();
      setuser(response.user);
    } catch {
      setuser(null);
    }
  }, [setuser]);

  useEffect(() => {
    handleGetMe();
  }, [handleGetMe]);

  return {
    user,
    loading,
    handleLogin,
    handleRegister,
    handleGetMe,
  };
};
