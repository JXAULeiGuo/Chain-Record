import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import userStorage from '../utils/userStorage';

interface CreditsContextType {
  credits: number;
  addCredits: (amount: number) => void;
  deductCredits: (amount: number) => boolean;
  refreshCredits: () => void;
}

const CreditsContext = createContext<CreditsContextType | undefined>(undefined);

export const CreditsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [credits, setCredits] = useState(10);

  const refreshCredits = useCallback(() => {
    if (user?.id) {
      const currentCredits = userStorage.getCredits(user.id);
      setCredits(currentCredits);
    }
  }, [user?.id]);

  useEffect(() => {
    refreshCredits();
  }, [refreshCredits]);

  const addCredits = (amount: number) => {
    if (user?.id) {
      const newCredits = userStorage.addCredits(amount, user.id);
      setCredits(newCredits);
    }
  };

  const deductCredits = (amount: number): boolean => {
    if (user?.id) {
      const success = userStorage.deductCredits(amount, user.id);
      if (success) {
        refreshCredits();
      }
      return success;
    }
    return false;
  };

  return (
    <CreditsContext.Provider value={{ credits, addCredits, deductCredits, refreshCredits }}>
      {children}
    </CreditsContext.Provider>
  );
};

export const useCredits = (): CreditsContextType => {
  const context = useContext(CreditsContext);
  if (!context) {
    throw new Error('useCredits must be used within a CreditsProvider');
  }
  return context;
};
