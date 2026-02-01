import { useUserStore } from '../store';

// Custom hook that provides a similar interface to the old useAuth hook
export const useAuth = () => {
  const {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    checkStoredAuth,
    refreshUser,
  } = useUserStore();

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    checkStoredAuth,
    refreshUser,
  };
};
