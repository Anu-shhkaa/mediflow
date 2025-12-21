import { useEffect, useState } from 'react';
import { authService, User } from './auth';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    authService.initialize().then(() => {
      setUser(authService.getCurrentUser());
    });
  }, []);

 const login = async (
  email: string,
  password: string,
  firebaseToken: string
) => {
  setIsLoading(true);
  try {
    const response = await authService.login(email, password, firebaseToken);
    setUser(response.data.user);
  } finally {
    setIsLoading(false);
  }
};


  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };
};
